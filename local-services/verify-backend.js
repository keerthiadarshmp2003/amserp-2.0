const { spawn, execSync } = require('child_process');
const http = require('http');

function waitForOutput(proc, match, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timeout waiting for: ' + match)), timeoutMs);
    let buf = '';
    const onData = (d) => {
      buf += d.toString();
      process.stdout.write(d);
      if (buf.includes(match)) {
        clearTimeout(timer);
        resolve();
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', (d) => process.stderr.write(d));
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Exited early with code ' + code));
    });
  });
}

function request(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3010,
      path,
      method,
      headers: {
        ...headers,
        ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {})
      }
    }, (res) => {
      let out = '';
      res.on('data', c => out += c);
      res.on('end', () => resolve({ status: res.statusCode, body: out }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const ds = spawn(process.execPath, ['start-datastores.js'], { cwd: 'C:/Projects/F12-SM-NEW/local-services' });
  let be = null;
  try {
    await waitForOutput(ds, 'DATASTORES_READY', 30000);
    execSync(`"${process.execPath}" seed-local-db.js`, { cwd: 'C:/Projects/F12-SM-NEW/local-services', stdio: 'inherit' });

    be = spawn(process.execPath, ['app.js'], { cwd: 'C:/Projects/F12-SM-NEW/f12-sm/f12-sm' });
    await waitForOutput(be, 'Successfully connected to MongoDB', 25000);
    await new Promise(r => setTimeout(r, 1000));

    const health = await request('GET', '/health');
    console.log('HEALTH:', health.status, health.body);

    const login = await request('POST', '/user/cms/login', {
      pn: '+919999999999',
      p: 'LocalTest123',
      sc: 'local',
      ial: '1'
    });
    const parsed = JSON.parse(login.body);
    console.log('LOGIN:', login.status, 'success=', parsed.success, 'hasToken=', Boolean(parsed.data && parsed.data.token), 'orgId=', parsed.data && parsed.data.oi);

    if (parsed.data && parsed.data.token) {
      const students = await request('GET', '/student/list?orgId=' + parsed.data.oi, null, {
        Authorization: parsed.data.token
      });
      console.log('STUDENTS:', students.status, students.body.slice(0, 300));
    }
  } finally {
    if (be) be.kill('SIGTERM');
    ds.kill('SIGTERM');
    await new Promise(r => setTimeout(r, 1000));
    process.exit(0);
  }
})().catch(e => { console.error(e); process.exit(1); });
