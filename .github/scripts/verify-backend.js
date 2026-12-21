const path = require('path');

process.env.VERCEL = '1';
process.env.IS_LOCAL_ENVIRONMENT = 'true';
process.env.MODULE_FOLDER = JSON.stringify({
  user: 'f12-node-user-app',
  organization: 'f12-node-organization-app',
  campaign: 'f12-node-campaign-app',
});
process.env.PROJECT_NAME = 'f12-sm';
process.env.CACHE_LOC = 'cache';

const appPath = path.resolve(process.cwd(), 'api', 'index.js');
const app = require(appPath);

if (typeof app !== 'function') {
  console.error('Expected Express app function from api/index.js, got:', typeof app);
  process.exit(1);
}

console.log('BACKEND_BOOT_OK');
