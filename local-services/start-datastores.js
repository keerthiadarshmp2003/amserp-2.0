const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { RedisMemoryServer } = require('redis-memory-server');

const DB_PATH = path.resolve(__dirname, '..', '.local-data', 'mongodb');
fs.mkdirSync(DB_PATH, { recursive: true });

let mongod = null;
let redis = null;

async function shutdown(signal) {
  console.log(`\n[local-datastores] Received ${signal}, shutting down...`);
  try {
    if (redis) await redis.stop();
  } catch (e) {
    console.error('[local-datastores] Redis stop error:', e.message);
  }
  try {
    if (mongod) await mongod.stop();
  } catch (e) {
    console.error('[local-datastores] Mongo stop error:', e.message);
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

(async () => {
  try {
    mongod = await MongoMemoryServer.create({
      instance: {
        ip: '127.0.0.1',
        port: 27017,
        dbName: 'f12_sm_local',
        dbPath: DB_PATH,
        storageEngine: 'wiredTiger',
      },
    });
    console.log(`[local-datastores] MongoDB listening at ${mongod.getUri()}f12_sm_local (dbPath: ${DB_PATH})`);

    redis = await RedisMemoryServer.create({
      instance: {
        ip: '127.0.0.1',
        port: 6379,
      },
    });
    const rHost = await redis.getHost();
    const rPort = await redis.getPort();
    console.log(`[local-datastores] Redis listening at ${rHost}:${rPort}`);
    console.log('DATASTORES_READY');

    // Keep process alive
    setInterval(() => {}, 60 * 60 * 1000);
  } catch (err) {
    console.error('[local-datastores] Startup failed:', err);
    process.exit(1);
  }
})();
