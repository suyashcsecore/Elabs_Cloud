require('dotenv').config();
const net = require('net');
const dns = require('dns');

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
    // connect(port, host)
    args[1] = '34.205.173.201';
  }
  return origConnect.apply(this, args);
};

const { Client } = require('pg');
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    servername: 'ep-little-boat-b78fh9xp-pooler.c-13.us-east-1.aws.neon.tech',
    rejectUnauthorized: false,
  },
});

client
  .connect()
  .then(() => {
    console.log('PATCHED_SOCKET_SUCCESS!');
    return client.query('SELECT NOW()');
  })
  .then((r) => {
    console.log('DB TIME:', r.rows[0]);
    return client.end();
  })
  .catch((e) => {
    console.error('FAIL:', e);
    process.exit(1);
  });
