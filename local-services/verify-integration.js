const { spawn, execSync } = require('child_process');
const http = require('http');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

function waitForHttp(port, urlPath, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.request({ hostname: '127.0.0.1', port, path: urlPath, method: 'GET', timeout: 3000 }, (res) => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timeout waiting for http://127.0.0.1:${port}${urlPath}`));
        } else {
          setTimeout(attempt, 600);
        }
      });
      req.end();
    };
    attempt();
  });
}

function waitForOutput(proc, match, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timeout waiting for: ' + match)), timeoutMs);
    let buf = '';
    proc.stdout.on('data', (d) => {
      buf += d.toString();
      if (buf.includes(match)) {
        clearTimeout(timer);
        resolve();
      }
    });
    proc.stderr.on('data', (d) => process.stderr.write(d));
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Process exited early with code ' + code));
    });
  });
}

function httpReq(port, method, reqPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const isBuffer = Buffer.isBuffer(body);
    const payload = isBuffer ? body : (typeof body === 'string' ? body : (body ? JSON.stringify(body) : null));
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: reqPath,
      method,
      headers: {
        ...headers,
        ...(payload && !headers['Content-Type'] ? { 'Content-Type': 'application/json' } : {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8')
      }));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function mergeCookies(existingCookies, setCookieHeaders) {
  const jar = { ...existingCookies };
  for (const raw of (setCookieHeaders || [])) {
    const pair = raw.split(';')[0];
    const eq = pair.indexOf('=');
    if (eq > 0) {
      const name = pair.slice(0, eq).trim();
      const val = pair.slice(eq + 1).trim();
      if (val === '' && raw.toLowerCase().includes('max-age=0')) {
        delete jar[name];
      } else {
        jar[name] = val;
      }
    }
  }
  return jar;
}

function formatCookies(jar) {
  return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
}

(async () => {
  const procs = [];
  const spawnNext = (dir, port) => {
    const p = spawn(process.execPath, [path.join(dir, 'node_modules/next/dist/bin/next'), 'start', '-p', String(port)], {
      cwd: dir,
      env: { ...process.env },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    p.stderr.on('data', d => process.stderr.write(`[next:${port}] ${d}`));
    procs.push(p);
    return p;
  };

  try {
    console.log('1. Starting local MongoDB (:27017) & Redis (:6379)...');
    const ds = spawn(process.execPath, ['start-datastores.js'], { cwd: 'C:/Projects/F12-SM-NEW/local-services' });
    procs.push(ds);
    await waitForOutput(ds, 'DATASTORES_READY', 30000);

    console.log('2. Seeding local database...');
    execSync(`"${process.execPath}" seed-local-db.js`, { cwd: 'C:/Projects/F12-SM-NEW/local-services', stdio: 'inherit' });

    console.log('3. Starting Backend (:3010)...');
    const be = spawn(process.execPath, ['app.js'], { cwd: 'C:/Projects/F12-SM-NEW/f12-sm/f12-sm' });
    procs.push(be);
    await waitForOutput(be, 'Successfully connected to MongoDB', 25000);
    await waitForHttp(3010, '/health', 15000);

    console.log('4. Starting Utilities CMS (:3003) & User CMS (:3002)...');
    spawnNext('C:/Projects/F12-SM-NEW/f12-sm-utilities-cms-sparkit/f12-sm-utilities-cms-sparkit', 3003);
    spawnNext('C:/Projects/F12-SM-NEW/f12-sm-user-cms-sparkit/f12-sm-user-cms-sparkit', 3002);
    await waitForHttp(3003, '/mf/remoteEntry.js', 30000);
    await waitForHttp(3002, '/mf/remoteEntry.js', 30000);

    console.log('5. Starting Main CMS Host (:3000)...');
    spawnNext('C:/Projects/F12-SM-NEW/f12-sm-root-cms-sparkit/f12-sm-root-cms-sparkit', 3000);
    await waitForHttp(3000, '/auth/login', 30000);

    // --- CHECKS ---
    const results = [];
    const check = async (name, fn) => {
      await fn();
      results.push({ name, status: 'PASS' });
      console.log(`[PASS] ${name}`);
    };

    await check('Backend /health returns 200 & dbState=1 & localEnv=true', async () => {
      const r = await httpReq(3010, 'GET', '/health');
      assert.strictEqual(r.status, 200);
      const j = JSON.parse(r.body);
      assert.strictEqual(j.dbState, 1);
      assert.strictEqual(j.localEnv, true);
    });

    await check('Utilities CMS (:3003) serves MF 2.0 remoteEntry.js with CORS', async () => {
      const c = await httpReq(3003, 'GET', '/mf/remoteEntry.js');
      assert.strictEqual(c.status, 200);
      assert.strictEqual(c.headers['access-control-allow-origin'], '*');
      assert.ok(c.body.includes('UtlDrawer') || c.body.includes('utl'));
    });

    await check('User CMS (:3002) serves MF 2.0 remoteEntry.js with CORS and /auth/login', async () => {
      const c = await httpReq(3002, 'GET', '/mf/remoteEntry.js');
      const p = await httpReq(3002, 'GET', '/auth/login');
      assert.strictEqual(c.status, 200);
      assert.strictEqual(c.headers['access-control-allow-origin'], '*');
      assert.strictEqual(p.status, 200);
    });

    let token = '';
    let orgId = '';
    await check('Backend Login (/user/cms/login) succeeds for local school admin', async () => {
      const r = await httpReq(3010, 'POST', '/user/cms/login', {
        pn: '+919999999999',
        p: 'LocalTest123',
        sc: 'local',
        ial: '1'
      });
      assert.strictEqual(r.status, 200);
      const j = JSON.parse(r.body);
      assert.strictEqual(j.success, true);
      assert.ok(j.data.token);
      token = j.data.token;
      orgId = j.data.oi;
    });

    await check('Backend Student, Academics, Class APIs return seeded local records', async () => {
      const st = await httpReq(3010, 'GET', `/student?orgId=${orgId}`, null, { Authorization: token });
      const ac = await httpReq(3010, 'GET', `/academics?orgId=${orgId}`, null, { Authorization: token });
      const cl = await httpReq(3010, 'GET', `/class?orgId=${orgId}`, null, { Authorization: token });
      assert.strictEqual(st.status, 200);
      assert.strictEqual(ac.status, 200);
      assert.strictEqual(cl.status, 200);
      assert.ok(st.body.includes('Aarav'));
      assert.ok(ac.body.includes('2026') && ac.body.includes('2027'));
      assert.ok(cl.body.includes('Grade 1'));
    });

    let createdSubjectId = '';
    await check('Backend Subject CRUD (POST -> GET -> DELETE) works', async () => {
      const cr = await httpReq(3010, 'POST', '/subject', {
        n: 'Local Regression Science',
        c: 'SCI-101',
        d: 'Test subject',
        ia: true
      }, { Authorization: token });
      assert.strictEqual(cr.status, 201);
      const cj = JSON.parse(cr.body);
      assert.strictEqual(cj.success, true);
      createdSubjectId = cj.data.i;

      const list = await httpReq(3010, 'GET', `/subject?orgId=${orgId}`, null, { Authorization: token });
      assert.strictEqual(list.status, 200);
      assert.ok(list.body.includes('Local Regression Science'));

      const del = await httpReq(3010, 'DELETE', `/subject/${createdSubjectId}`, null, { Authorization: token });
      assert.strictEqual(del.status, 200);
    });

    await check('Backend local file upload saves to disk and serves over /uploads', async () => {
      const boundary = '----LocalTestBoundary12345';
      const pngBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
      const header = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="test-dot.png"\r\nContent-Type: image/png\r\n\r\n`);
      const footer = Buffer.from(`\r\n--${boundary}--\r\n`);
      const payload = Buffer.concat([header, pngBytes, footer]);

      const up = await httpReq(3010, 'POST', `/file/upload?imageType=PUBLIC_IMAGE&referenceId=${orgId}&makePublic=true`, payload, {
        Authorization: token,
        'Content-Type': `multipart/form-data; boundary=${boundary}`
      });
      assert.strictEqual(up.status, 200);
      const uj = JSON.parse(up.body);
      assert.strictEqual(uj.success, true);
      assert.ok(uj.data.url.startsWith('http://localhost:3010/uploads/'));

      const relPath = new URL(uj.data.url).pathname;
      const fetched = await httpReq(3010, 'GET', relPath);
      assert.strictEqual(fetched.status, 200);
    });

    // --- NextAuth & Main CMS Federated Pages ---
    let cookies = {};
    await check('Main CMS (:3000) unauthenticated / redirects to /auth/login & /auth/login renders', async () => {
      const rootRes = await httpReq(3000, 'GET', '/');
      assert.strictEqual(rootRes.status, 302);
      assert.ok((rootRes.headers.location || '').includes('/auth/login'));

      const loginPage = await httpReq(3000, 'GET', '/auth/login');
      assert.strictEqual(loginPage.status, 200);
    });

    await check('Main CMS NextAuth login flow persists session cookie and fetches /api/auth/session', async () => {
      const csrfRes = await httpReq(3000, 'GET', '/api/auth/csrf');
      assert.strictEqual(csrfRes.status, 200);
      cookies = mergeCookies(cookies, csrfRes.headers['set-cookie']);
      const { csrfToken } = JSON.parse(csrfRes.body);
      assert.ok(csrfToken);

      const formBody = new URLSearchParams({
        csrfToken,
        pn: '+919999999999',
        p: 'LocalTest123',
        sc: 'local',
        ial: '1',
        callbackUrl: 'http://localhost:3000/',
        json: 'true'
      }).toString();

      const cbRes = await httpReq(3000, 'POST', '/api/auth/callback/credentials', formBody, {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: formatCookies(cookies)
      });
      assert.ok(cbRes.status === 200 || cbRes.status === 302);
      cookies = mergeCookies(cookies, cbRes.headers['set-cookie']);

      const sessRes = await httpReq(3000, 'GET', '/api/auth/session', null, {
        Cookie: formatCookies(cookies)
      });
      assert.strictEqual(sessRes.status, 200);
      const sess = JSON.parse(sessRes.body);
      assert.ok(sess.accessToken, 'Expected session.accessToken');
      assert.strictEqual(sess.orgId, orgId);
    });

    const authPages = [
      '/',
      '/profile',
      '/enquiry',
      '/shuffle',
      '/staff',
      '/teacher',
      '/guardian',
      '/student',
      '/academic',
      '/class',
      '/fee/category',
      '/report/class'
    ];
    for (const pg of authPages) {
      await check(`Authenticated Main CMS route ${pg} renders HTTP 200`, async () => {
        const res = await httpReq(3000, 'GET', pg, null, { Cookie: formatCookies(cookies) });
        assert.strictEqual(res.status, 200, `Expected 200 for ${pg}, got ${res.status}`);
      });
    }

    console.log(`\nALL ${results.length} INTEGRATED CHECKS PASSED!`);
    process.exitCode = 0;
  } finally {
    for (const p of procs.reverse()) {
      if (!p.pid) continue;
      try {
        if (process.platform === 'win32') {
          execSync(`taskkill /PID ${p.pid} /T /F`, { stdio: 'ignore' });
        } else {
          p.kill('SIGTERM');
        }
      } catch {}
    }
    await new Promise(r => setTimeout(r, 1500));
  }
})().then(() => process.exit(0)).catch(err => {
  console.error('\nINTEGRATION TEST FAILED:', err);
  process.exit(1);
});
