const { Logger } = require('./logger');
const fs = require("fs");
const logger = new Logger(process.env.LOG_LEVEL);

const path = require('path');

async function checkAuth(roleIds, permission, next) {
    try {
        const cacheLoc = process.env.CACHE_LOC;

        if (!cacheLoc) {
            console.error("CACHE_LOC is not defined in the environment variables.");
            return next(new Error("CACHE_LOC is not defined."));  // Send error to next middleware
        }
        const fullPath = global.baseDir;

        for (let i = 0; i < roleIds.length; i++) {
            const roleId = roleIds[i];
            const permissionPath = path.join(cacheLoc, 'permissions', `${roleId}-permission.json`);

            if (!fs.existsSync(permissionPath)) {
                logger.debug(`${permissionPath} is not available.`);
                if (i === roleIds.length - 1) {
                    next('router');
                    logger.debug(`${permission} permission file not found for roleId: ${roleId}`);
                }
            } else {
                const permissionFile = require(fullPath+'/'+permissionPath);  // Dynamically import the permission file

                // Check if permission exists for the module in the permission file
                const isPermissionAvailable = Object.values(permissionFile).some(actions => actions.includes(permission));

                if (isPermissionAvailable) {
                    logger.debug(`${permission} permission is available for roleId: ${roleId}`);
                    return next();  // If permission is found, move to the next middleware
                } else {
                    logger.debug(`${permission} permission is NOT available for roleId: ${roleId}`);
                    if (i === roleIds.length - 1) { // If it's the last roleId, send error
                        next('router');
                        logger.debug(`${permission} permission is NOT available for any roleId.`);
                    }
                }
            }
        }

    } catch (exception) {
        console.error("Error in checkAuth function:", exception);
        return next(exception);  // Pass the exception to next middleware for handling
    }
}

async function getPermissionData(moduleVal) {
    let file = [];
    const fullPath = global.baseDir;
    let pathVal = fullPath + '/';

    if (moduleVal !== process.env.PROJECT_NAME.toLowerCase()) {
        const moduleFolder = process.env.MODULE_FOLDER;
        const moduleJSON = JSON.parse(moduleFolder);
        const moduleName = moduleJSON[moduleVal];
        pathVal = pathVal + 'modules/' + moduleName + '/';
    }

    const permissionFileName = 'permission.json';
    const permissionFilePath = path.join(pathVal, permissionFileName);

    if (fs.existsSync(permissionFilePath)) {
        file = require(permissionFilePath);
    }

    return file;
}

async function getPermissionRoutesByPermission(moduleVal, permissionValues) {

    let file = [];
    const fullPath = global.baseDir;
    let pathVal = fullPath + '/';

    if (moduleVal !== process.env.PROJECT_NAME.toLowerCase()) {
        const moduleFolder = process.env.MODULE_FOLDER;
        const moduleJSON = JSON.parse(moduleFolder);
        const moduleName = moduleJSON[moduleVal];
        pathVal = pathVal + 'modules/' + moduleName + '/';
    }

    const permissionFileName = 'permission-group.json';
    const permissionFilePath = path.join(pathVal, permissionFileName);

    if (fs.existsSync(permissionFilePath)) {
        file = require(permissionFilePath);
    }

    let permissionRouteObj = {};
    if (permissionValues) {
        for (let i = 0; i < permissionValues.length; i++) {
            if (file) {
                // Find the routes for the current permission
                const permissionRoutes = file.find(item => item[permissionValues[i]])?.[permissionValues[i]] || [];
                permissionRouteObj[permissionValues[i]] = permissionRoutes;
            }
        }
    }

    return permissionRouteObj;
}


module.exports.checkAuth = checkAuth;
module.exports.getPermissionData = getPermissionData;
module.exports.getPermissionRoutesByPermission = getPermissionRoutesByPermission;
