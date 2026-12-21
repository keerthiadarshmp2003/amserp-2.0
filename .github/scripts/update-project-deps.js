const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const mode = process.argv[2] === 'all' ? 'all' : 'safe';
const targetIds = (process.argv[3] || 'backend,rootCms,userCms,utlCms')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const BACKEND_BOOT_CHECK = [
  'node -c app.js',
  `node -e "process.env.VERCEL='1';process.env.IS_LOCAL_ENVIRONMENT='true';process.env.MODULE_FOLDER=JSON.stringify({user:'f12-node-user-app',organization:'f12-node-organization-app',campaign:'f12-node-campaign-app'});process.env.PROJECT_NAME='f12-sm';process.env.CACHE_LOC='cache';const app=require('./api/index.js');if(typeof app!=='function')process.exit(1);console.log('BACKEND_BOOT_OK');"`,
].join(' && ');

const PROJECTS = {
  backend: {
    dir: 'f12-sm/f12-sm',
    verifyCmd: BACKEND_BOOT_CHECK,
  },
  utlCms: {
    dir: 'f12-sm-utilities-cms-sparkit/f12-sm-utilities-cms-sparkit',
    verifyCmd: 'npm run lint && npm run build',
  },
  userCms: {
    dir: 'f12-sm-user-cms-sparkit/f12-sm-user-cms-sparkit',
    verifyCmd: 'npm run lint && npm run build',
  },
  rootCms: {
    dir: 'f12-sm-root-cms-sparkit/f12-sm-root-cms-sparkit',
    verifyCmd: 'npm run lint && npm run build',
  },
};

// Framework major rewrites that require manual code migration rather than unattended version bumps
const BREAKING_MAJOR_SKIP = new Set([
  'express',
  'mongoose',
  'helmet',
  'multer',
  'nodemailer',
  'firebase-admin',
  '@mui/material',
  '@mui/icons-material',
  '@mui/x-charts',
  'tailwindcss',
  'typescript',
  'eslint',
  'eslint-config-next',
  'react',
  'react-dom',
  'next',
  '@types/react',
  '@types/react-dom',
]);

function run(cmd, cwd) {
  console.log(`\n$ (${cwd}) ${cmd}`);
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      CYPRESS_INSTALL_BINARY: '0',
      BASE_URL: process.env.BASE_URL || 'https://amserp-root-cms.vercel.app/',
      APIURL: process.env.APIURL || 'https://amserp-backend.vercel.app',
      USER: process.env.USER || 'https://amserp-user-cms.vercel.app/',
      UTL: process.env.UTL || 'https://amserp-utl-cms.vercel.app/',
      SHORT_CODE: process.env.SHORT_CODE || 'local',
      NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'https://amserp-root-cms.vercel.app',
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || 'ci-build-verification-secret',
    },
  });
}

function runCapture(cmd, cwd) {
  return execSync(cmd, { cwd, encoding: 'utf8', env: { ...process.env, CYPRESS_INSTALL_BINARY: '0' } });
}

function tryUpdateProject(id, config) {
  const cwd = path.resolve(process.cwd(), config.dir);
  if (!fs.existsSync(cwd)) {
    console.log(`Skipping ${id}: directory not found (${cwd})`);
    return;
  }

  console.log(`\n==============================`);
  console.log(`Updating ${id} (${config.dir}) [mode=${mode}]`);
  console.log(`==============================`);

  // Step 1: Always apply guaranteed backwards-compatible minor & patch updates first
  run('npx --yes npm-check-updates -u --target minor', cwd);
  run('npm install --legacy-peer-deps', cwd);
  run(config.verifyCmd, cwd);

  if (mode !== 'all') {
    return;
  }

  // Step 2: In "all" mode, test compatible non-breaking major updates per package with rollback guard
  let majorMap = {};
  try {
    const out = runCapture('npx --yes npm-check-updates --target latest --jsonUpgraded', cwd).trim();
    if (out) majorMap = JSON.parse(out);
  } catch (err) {
    console.warn(`Could not list major upgrades for ${id}: ${err.message}`);
    return;
  }

  const candidates = Object.entries(majorMap);
  if (candidates.length === 0) {
    console.log(`No remaining major upgrades for ${id}.`);
    return;
  }

  const pkgPath = path.join(cwd, 'package.json');
  const lockPath = path.join(cwd, 'package-lock.json');

  for (const [pkg, nextVer] of candidates) {
    if (BREAKING_MAJOR_SKIP.has(pkg)) {
      console.log(`Skipping breaking framework major in ${id}: ${pkg} -> ${nextVer} (requires manual code migration)`);
      continue;
    }

    const prevPkg = fs.readFileSync(pkgPath, 'utf8');
    const prevLock = fs.existsSync(lockPath) ? fs.readFileSync(lockPath, 'utf8') : null;
    try {
      const parsed = JSON.parse(prevPkg);
      if (parsed.dependencies && parsed.dependencies[pkg]) {
        parsed.dependencies[pkg] = nextVer;
      } else if (parsed.devDependencies && parsed.devDependencies[pkg]) {
        parsed.devDependencies[pkg] = nextVer;
      } else {
        continue;
      }
      fs.writeFileSync(pkgPath, JSON.stringify(parsed, null, 2) + '\n');
      console.log(`Testing major upgrade: ${pkg} -> ${nextVer} in ${id}`);
      run('npm install --legacy-peer-deps', cwd);
      run(config.verifyCmd, cwd);
      console.log(`PASSED major upgrade: ${pkg} -> ${nextVer}`);
    } catch (err) {
      console.warn(`ROLLBACK breaking major upgrade: ${pkg} -> ${nextVer} (${err.message})`);
      fs.writeFileSync(pkgPath, prevPkg);
      if (prevLock !== null) fs.writeFileSync(lockPath, prevLock);
      run('npm install --legacy-peer-deps', cwd);
    }
  }
}

for (const id of targetIds) {
  if (PROJECTS[id]) {
    tryUpdateProject(id, PROJECTS[id]);
  }
}
