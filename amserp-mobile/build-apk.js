const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const isRelease = process.argv.includes('--release');

const defaultSdk = path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
if (!process.env.ANDROID_HOME && defaultSdk && fs.existsSync(defaultSdk)) {
  process.env.ANDROID_HOME = defaultSdk;
  process.env.ANDROID_SDK_ROOT = defaultSdk;
}

if (!process.env.ANDROID_HOME || !fs.existsSync(process.env.ANDROID_HOME)) {
  console.error('ANDROID_HOME not found. Install Android SDK or set ANDROID_HOME.');
  process.exit(1);
}

const androidDir = path.join(root, 'android');
if (!fs.existsSync(androidDir)) {
  console.error('android/ folder not initialized yet. Run: npx cap add android');
  process.exit(1);
}

// Write local.properties so Gradle finds the local Android SDK automatically
const escapedSdk = process.env.ANDROID_HOME.replace(/\\/g, '\\\\');
fs.writeFileSync(path.join(androidDir, 'local.properties'), `sdk.dir=${escapedSdk}\n`, 'utf8');

console.log('Syncing Capacitor web config to android/ ...');
execSync('npx cap sync android', { cwd: root, stdio: 'inherit' });

const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const task = isRelease ? 'assembleRelease' : 'assembleDebug';
console.log(`Building Android APK via ${gradlew} ${task} ...`);
execSync(`${gradlew} ${task}`, { cwd: androidDir, stdio: 'inherit' });

const apkSrc = isRelease
  ? path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release-unsigned.apk')
  : path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');

if (!fs.existsSync(apkSrc)) {
  console.error(`Expected APK not found at: ${apkSrc}`);
  process.exit(1);
}

const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outName = isRelease ? 'AMSERP-2.0-release-unsigned.apk' : 'AMSERP-2.0-debug.apk';
const apkDest = path.join(distDir, outName);
fs.copyFileSync(apkSrc, apkDest);
console.log(`\nAPK built successfully:\n  ${apkDest} (${fs.statSync(apkDest).size} bytes)`);
