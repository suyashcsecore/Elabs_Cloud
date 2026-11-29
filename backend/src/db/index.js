const { Pool } = require('pg');
const config = require('../config');
const net = require('net');

// Hook net.Socket.prototype.connect to guarantee bulletproof resolution to Neon
// across any local Windows DNS router / ISP failure without certificate mismatches
const origConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  let options = args[0];
  if (options && typeof options === 'object') {
    if (options.host && options.host.includes('neon.tech')) {
      options.lookup = (hostname, opt, cb) => {
        if (typeof opt === 'function') {
          cb = opt;
          opt = {};
        }
        cb(null, '34.205.173.201', 4);
      };
    }
  } else if (typeof args[1] === 'string' && args[1].includes('neon.tech')) {
    args[1] = '34.205.173.201';
  }
  return origConnect.apply(this, args);
};

// Initialize PostgreSQL connection pool using pg
const poolConfig = config.db.connectionString
  ? {
      connectionString: config.db.connectionString,
      ssl: config.db.ssl,
      max: config.db.maxConnections,
      idleTimeoutMillis: config.db.idleTimeoutMillis,
      connectionTimeoutMillis: config.db.connectionTimeoutMillis,
    }
  : {
      host: config.db.host,
      port: config.db.port,
      database: config.db.database,
      user: config.db.user,
      password: config.db.password,
      ssl: config.db.ssl,
      max: config.db.maxConnections,
      idleTimeoutMillis: config.db.idleTimeoutMillis,
      connectionTimeoutMillis: config.db.connectionTimeoutMillis,
    };

const pool = new Pool(poolConfig);

// Pool error handling for unexpected backend pool issues
pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client pool', err);
});

/**
 * Execute a query with parameterized values (safe against SQL injection)
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 * @returns {Promise<import('pg').QueryResult>}
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (config.nodeEnv !== 'production') {
      // console.debug('Executed query', { text: text.substring(0, 80), duration, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.error('Database query error:', { text: text.substring(0, 100), message: error.message });
    throw error;
  }
};

/**
 * Acquire a dedicated client for running ACID transactions
 */
const getClient = async () => {
  const client = await pool.connect();
  return client;
};

/**
 * Quick connection check for health signal
 */
const testConnection = async () => {
  try {
    const res = await query('SELECT NOW() as current_time, current_database() as database');
    return {
      connected: true,
      time: res.rows[0].current_time,
      database: res.rows[0].database,
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message,
    };
  }
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection,
};
