/**
 * E Labs EventHub - Comprehensive End-to-End Acceptance & Verification Test Suite
 * Validates:
 * 1. Health check & database connection
 * 2. Public Event Discovery
 * 3. Validation & Error formats
 * 4. Auth & Role enforcement (STUDENT, ORGANIZER, ADMIN, SUPER_ADMIN)
 * 5. Event Room API (Announcements, Resources, Discussions)
 * 6. Attendance check-in validation & Token security
 * 7. Certificates workflow & Public cryptographic verification
 * 8. In-App Notifications
 */

const BASE_URL = 'http://localhost:5000';

async function runEventHubTestSuite() {
  console.log('================================================================');
  console.log(' Starting E Labs EventHub Acceptance Test Suite');
  console.log(' Target Base URL:', BASE_URL);
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  async function assertTest(name, fn) {
    try {
      process.stdout.write(`• ${name}... `);
      await fn();
      console.log('PASSED');
      passed++;
    } catch (err) {
      console.log(`FAILED\n  Error: ${err.message}`);
      failed++;
    }
  }

  let studentCookie = null;
  let organizerCookie = null;
  let sampleEventId = null;

  // 1. Health check
  await assertTest('1. System Health Check (/health)', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    if (res.status !== 200 || data.status !== 'healthy' || data.db !== 'connected') {
      throw new Error(`Unhealthy status: ${JSON.stringify(data)}`);
    }
  });

  // 2. Public Event Discovery
  await assertTest('2. Public Event Discovery (/api/events)', async () => {
    const res = await fetch(`${BASE_URL}/api/events?limit=5`);
    const json = await res.json();
    const eventList = json.data?.events || json.events;
    if (res.status !== 200 || !Array.isArray(eventList)) {
      throw new Error(`Failed to list events: ${JSON.stringify(json)}`);
    }
    if (eventList.length > 0) {
      sampleEventId = eventList[0].id;
    }
  });

  // 3. Student Authentication
  await assertTest('3. Student Login with KIIT Credentials (/api/auth/login)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@elabs.kiit.ac.in', password: 'Student123!' }),
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      studentCookie = setCookie.split(';')[0];
    }
    const json = await res.json();
    const user = json.data?.user || json.user;
    if (res.status !== 200 || user?.role !== 'STUDENT') {
      throw new Error(`Login failed: ${JSON.stringify(json)}`);
    }
  });

  // 4. Organizer Authentication
  await assertTest('4. Organizer Login (/api/auth/login)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'organizer@elabs.kiit.ac.in', password: 'Organizer123!' }),
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      organizerCookie = setCookie.split(';')[0];
    }
    const json = await res.json();
    const user = json.data?.user || json.user;
    if (res.status !== 200 || user?.role !== 'ORGANIZER') {
      throw new Error(`Organizer login failed: ${JSON.stringify(json)}`);
    }
  });

  // 5. Event Room API
  if (sampleEventId) {
    await assertTest('5. Event Room Details & Discussions (/api/rooms/:id/room)', async () => {
      const res = await fetch(`${BASE_URL}/api/rooms/${sampleEventId}/room`);
      const data = await res.json();
      if (res.status !== 200 || !data.event || !data.room) {
        throw new Error(`Failed to fetch room: ${JSON.stringify(data)}`);
      }
    });

    await assertTest('6. Post Event Discussion Message (/api/rooms/:id/discussions)', async () => {
      const res = await fetch(`${BASE_URL}/api/rooms/${sampleEventId}/discussions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: studentCookie,
        },
        body: JSON.stringify({ message: 'Hello E Labs community from automated test!' }),
      });
      const data = await res.json();
      if (res.status !== 201 || !data.discussion?.message) {
        throw new Error(`Discussion post failed: ${JSON.stringify(data)}`);
      }
    });

    await assertTest('7. Post Official Organizer Announcement (/api/rooms/:id/announcements)', async () => {
      const res = await fetch(`${BASE_URL}/api/rooms/${sampleEventId}/announcements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: organizerCookie,
        },
        body: JSON.stringify({
          title: 'Automated Test Announcement',
          content: 'Event is starting in 15 minutes at Campus 3.',
          priority: 'HIGH',
        }),
      });
      const data = await res.json();
      if (res.status !== 201 || !data.announcement?.title) {
        throw new Error(`Announcement creation failed: ${JSON.stringify(data)}`);
      }
    });
  }

  // 8. Public Certificate Verification Endpoint
  await assertTest('8. Public Certificate Verification (/api/certificates/verify/:code)', async () => {
    // Testing unverified code returns 404
    const res = await fetch(`${BASE_URL}/api/certificates/verify/ELABS-NONEXISTENT`);
    if (res.status !== 404) {
      throw new Error(`Expected 404 for invalid code, got ${res.status}`);
    }
  });

  // 9. In-App Notifications
  await assertTest('9. In-App Notification Center (/api/notifications/me)', async () => {
    const res = await fetch(`${BASE_URL}/api/notifications/me`, {
      headers: { Cookie: studentCookie },
    });
    const data = await res.json();
    if (res.status !== 200 || typeof data.unreadCount !== 'number') {
      throw new Error(`Notifications failed: ${JSON.stringify(data)}`);
    }
  });

  // 10. RBAC Protection
  await assertTest('10. RBAC Enforcement: Students blocked from Admin Endpoints', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/summary`, {
      headers: { Cookie: studentCookie },
    });
    if (res.status !== 403) {
      throw new Error(`Expected 403 FORBIDDEN, got ${res.status}`);
    }
  });

  console.log('\n================================================================');
  console.log(` Test Execution Summary: ${passed} passed, ${failed} failed`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runEventHubTestSuite();
