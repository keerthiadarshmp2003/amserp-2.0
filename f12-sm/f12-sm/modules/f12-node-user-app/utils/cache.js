const cacheManager = require('cache-manager');
const redisStore = require('cache-manager-ioredis');
const { Logger } = require('./logger');
const path = require("path");
const fs = require("fs");
const logger = new Logger(process.env.LOG_LEVEL);

let cacheClient;
async function initializeCache() {
    if ((process.env.IS_LOCAL_ENVIRONMENT && process.env.IS_LOCAL_ENVIRONMENT == 'true') || !process.env.CACHE_ENDPOINT) {
        logger.debug("Local or cacheless environment setup. Hence skipping cache");
        return;
    }
    cacheClient = cacheManager.caching({
        store: redisStore,
        host: process.env.CACHE_ENDPOINT,
        port: process.env.CACHE_PORT,
        ...(process.env.CACHE_PASSWORD || process.env.REDIS_PASSWORD
            ? { password: process.env.CACHE_PASSWORD || process.env.REDIS_PASSWORD }
            : {}),
        db: 0,
        ttl: 900
    });
    const redisClient = cacheClient.store.getClient();
    redisClient.on('connect', () => {
        logger.debug("REDIS:CONNECTED");
        return true;
    });
    redisClient.on('error', (error) => {
        logger.debug("REDIS:ERROR");
        logger.error(error);
        return false;
    });
}

async function getCacheClient() {
    if (!cacheClient) {
        initializeCache();
    }
}

async function deleteItem(key) {
    try {
        await getCacheClient();
        logger.debug(`Deleting item from cache with key: ${key}`);
        if (process.env.IS_LOCAL_ENVIRONMENT && process.env.IS_LOCAL_ENVIRONMENT == 'true') {
            logger.debug("Local environment setup. Hence skipping cache");
            return true;
        }
        await cacheClient.del(key);
        return true;
    } catch (exception) {
        logger.error(exception);
        return false;
    }
}

async function getItem(key) {
    try {
        await getCacheClient();
        logger.debug(`Getting item from cache with key: ${key}`);
        if (process.env.IS_LOCAL_ENVIRONMENT && process.env.IS_LOCAL_ENVIRONMENT == 'true') {
            logger.debug("Local environment setup. Hence skipping cache");
            return "1234";
        }
        const valueFromCache = await cacheClient.get(key);
        if (valueFromCache) { return valueFromCache; }
        return null;
    } catch (exception) {
        logger.error(exception);
        return null;
    }
}

async function setItem(key, value) {
    try {
        await getCacheClient();
        logger.debug(`Adding item to cache with key: ${key} and value: ${value}`);
        if (process.env.IS_LOCAL_ENVIRONMENT && process.env.IS_LOCAL_ENVIRONMENT == 'true') {
            logger.debug("Local environment setup. Hence skipping cache");
            return true;
        }
        await cacheClient.set(key, value);
        return true;
    } catch (exception) {
        logger.error(exception);
        return false;
    }
}

async function removeFromCacheFile(module, existPermission, roleId, fullPath) {
    try {
        const mode = 0o777;
        const cacheLoc = process.env.CACHE_LOC;

        // Define the file path
        const permissionPath = path.join(fullPath, `${cacheLoc}/permissions/${roleId}-permission.json`);

        // Ensure the directory exists
        const dirPath = path.dirname(permissionPath);
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }
        // Set the file permissions (POSIX only; Windows uses Read-Only bit)
        if (process.platform !== 'win32' && fs.existsSync(permissionPath)) {
            fs.chmodSync(permissionPath, mode);
        }

        // Check if the permission file exists
        if (fs.existsSync(permissionPath)) {
            // Read the existing file content
            const permissionPathVal = JSON.parse(fs.readFileSync(permissionPath, "utf8"));

            // Find the permissions by module
            const existPermissionByModule = existPermission.find(item => item[module])?.[module] || [];

            // Remove the permissions for the given module
            for (let i = 0; i < existPermissionByModule.length; i++) {
                const existPerm = existPermissionByModule[i];
                delete permissionPathVal[existPerm];
            }

            // Write the updated content back to the file
            //fs.writeFileSync(permissionPath, JSON.stringify(permissionPathVal, null, 2));
            console.log("Permission routes have been removed and file updated.");

            return { permissionPathVal: permissionPathVal };
        } else {
            console.log("Permission file does not exist.");
            return { success: false, error: "File not found" };
        }
    } catch (exception) {
        console.error("Error in removeFromCacheFile function:", exception);
        return { success: false, error: exception.message };
    }
}

async function addToCacheFile(permissionPath, permissionRoutes, permissionPathVal) {
    try {
        const mode = 0o777;

        // Ensure the directories exist before reading or writing the file
        const dirPath = path.dirname(permissionPath);

        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        // Set file permissions using chmodSync for synchronous execution
        if (process.platform !== 'win32' && fs.existsSync(permissionPath)) {
            fs.chmodSync(permissionPath, mode); // Ensure proper permissions for the file
        }

        if (fs.existsSync(permissionPath)) {
            // Read the existing file content
          // const existingData = JSON.parse(fs.readFileSync(permissionPath, "utf8"));
            const existingData = permissionPathVal;

            // Merge the new permission routes with the existing data
            const updatedData = {
                ...existingData,
                ...permissionRoutes
            };

            // Write the updated content back to the file
            fs.writeFileSync(permissionPath, JSON.stringify(updatedData, null, 2));
            console.log("File updated successfully.");
        } else {
            // If the file doesn't exist, create it with the new permission routes
            fs.writeFileSync(permissionPath, JSON.stringify(permissionRoutes, null, 2), { mode });
            console.log("File created and written successfully.");
        }
        if (process.platform !== 'win32') {
            const revertMode = 0o400;
            fs.chmodSync(permissionPath, revertMode);
        }

        return { success: true };
    } catch (exception) {
        console.error("Error in addToCacheFile function:", exception);
        return { success: false, error: exception.message };
    }
}

module.exports.deleteItem = deleteItem;
module.exports.getItem = getItem;
module.exports.setItem = setItem;
module.exports.removeFromCacheFile = removeFromCacheFile;
module.exports.addToCacheFile = addToCacheFile;