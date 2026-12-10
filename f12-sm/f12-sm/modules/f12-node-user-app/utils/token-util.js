const {PhoneNumberFormat} = require('google-libphonenumber');
const jwt = require('jsonwebtoken');
const functionPermission = require('../../../permissions/function-permission');
const AppInstallation = require('../models/AppInstallation');
const OrganizationMemberLink = require('../../f12-node-organization-app/models/OrganizationMemberLink');
const multer = require("multer");
const path = require("path");
const {getUserFileLimit} = require("../utils/image-upload-service");
const { getUserRolesBasedOnUiRoles } = require("../../../permissions/permissions");
const User = require("../models/User");
const { checkAuth } = require("../utils/permission");
const {Logger} = require("../utils/logger");
const logger = new Logger(process.env.LOG_LEVEL);

const fileStorage = multer.diskStorage({
    filename(req, file, cb) {
        cb(null, `${new Date().toISOString().replace(/:/g, '_')}${path.extname(file.originalname)}`)
    }
});
const upload = multer({storage: fileStorage}).single('file')

exports.verifyAuthToken = async (req, res, next) => {
    var hostname = req.headers.host;
    const authHeader = req.header('authorization');
    if (authHeader) {
        try {
            const verifiedToken = jwt.verify(authHeader, process.env.TOKEN_SECRET);
            if (verifiedToken.user) {
                req.user = verifiedToken.user;
                const role = req.user.roles.toString();
                if (req.user.id) {
                    if (role.includes('ADMIN') || role.includes('SUPER_ADMIN') || role.includes('USER')) {
                        next();
                    } else {
                        const appData = await AppInstallation.findOne({
                            currentToken: authHeader,
                            deletedDate: null
                        }).populate('user');
                        if (appData) {
                            const appUserId = appData?.user.id;
                            if (req.user.id === appUserId) {
                                next();
                            } else {
                                next('router');
                            }
                        } else {
                            next('router');
                        }
                    }
                }
            }
        } catch (exception) {
            console.error(exception.message);
            next('router');
        }
    } else {
        next('router');
    }
}

exports.verifyPermission = async (req, res, next) => {
    logger.debug("verify permission function");
    const userId = req.user.id;
    const userData = await User.findOne({ id: userId }).select('roles');
    req.user.roles = userData.roles;
    let userRoles = [];
    if (req.user.roles && functionPermission.permission) {
        userRoles = await getUserRolesBasedOnUiRoles(req.user?.roles);
        let permissionToFind = `${req.method.toUpperCase()}_${req.originalUrl.substring(1).toUpperCase().replace(/\//g, '_')}`;
        let permissionToFindArray = [];
        if (permissionToFind.indexOf('?') > -1) {
            permissionToFind = permissionToFind.substring(0, permissionToFind.indexOf('?'));
        }

        const splitOfPermissions = permissionToFind.split('_');
        for (let j = 0; j < splitOfPermissions.length; j++) {
            if (/^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/gi.test(splitOfPermissions[j])) {
                // URL has UUID in it. Ignore
            } else {
                permissionToFindArray.push(splitOfPermissions[j]);
            }
        }
        permissionToFind = permissionToFindArray.join('_');
        let availablePermissions = [];
        for (let i = 0; i < userRoles?.length; i++) {
            availablePermissions.push(...functionPermission.permission[userRoles[i]]);
        }
        if (availablePermissions?.indexOf(permissionToFind) > -1) {
            next();
        } else {
            console.error("Permission not granted for ", permissionToFind);
            next('router');
        }
    } else {
        next('router');
    }
}

exports.verifyOrganizationRole = async (req, res, next) => {
    const userId = req.user?.id;
    const orgId = req.user.orgId;
    const userData = await User.findOne({ id: userId }).select('roles');
    const orgLink = await OrganizationMemberLink.findOne({
        orgId: orgId,
        user: userData._id,
        deletedDate: null
    }).select('id role roleId').exec();
    const orgRole = (orgLink?.role && orgLink.role.length > 0)
        ? orgLink.role
        : (Array.isArray(userData?.roles) && userData.roles.includes('SUPER_ADMIN') ? ['SUPER_ADMIN'] : undefined);
    const roleHandler = process.env.ROLE_HANDLER;
    if (roleHandler === 'db') {
        const roleId = [orgLink?.roleId]??[];
        if (roleId ) {
            let permissionToFind = `${req.method.toUpperCase()}_${req.originalUrl.substring(1).toUpperCase().replace(/\//g, '_')}`;
            let permissionToFindArray = [];
            if (permissionToFind.indexOf('?') > -1) {
                permissionToFind = permissionToFind.substring(0, permissionToFind.indexOf('?'));
            }

            const splitOfPermissions = permissionToFind.split('_');
            for (let j = 0; j < splitOfPermissions.length; j++) {
                if (/^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/gi.test(splitOfPermissions[j])) {
                    // URL has UUID in it. Ignore
                } else {
                    permissionToFindArray.push(splitOfPermissions[j]);
                }
            }
            permissionToFind = permissionToFindArray.join('_');
            await checkAuth(roleId, permissionToFind, next);
        } else {
            next('router');
        }
    } else {
        if (orgRole && functionPermission.permission) {
            const userRoles = await getUserRolesBasedOnUiRoles(orgRole);
            let permissionToFind = `${req.method.toUpperCase()}_${req.originalUrl.substring(1).toUpperCase().replace(/\//g, '_')}`;
            let permissionToFindArray = [];
            if (permissionToFind.indexOf('?') > -1) {
                permissionToFind = permissionToFind.substring(0, permissionToFind.indexOf('?'));
            }

            const splitOfPermissions = permissionToFind.split('_');
            for (let j = 0; j < splitOfPermissions.length; j++) {
                if (/^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/gi.test(splitOfPermissions[j])) {
                    // URL has UUID in it. Ignore
                } else {
                    permissionToFindArray.push(splitOfPermissions[j]);
                }
            }
            permissionToFind = permissionToFindArray.join('_');
            let availablePermissions = [];
            for (let i = 0; i < userRoles?.length; i++) {
                availablePermissions.push(...functionPermission.permission[userRoles[i]]);
            }
            if (availablePermissions?.indexOf(permissionToFind) > -1) {
                next();
            } else {
                console.error("Permission not granted for ", permissionToFind);
                next('router');
            }
        } else {
            next('router');
        }
    }
}

exports.verifyFileSize = async (req, res, next) => {
    if (req.user?.id) {
        const role = req.user.roles.toString();
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
            next();
        } else {
            const maxFileLimit = await getUserFileLimit(req.user.id);
            const userArr = await User.findOne({id: req.user.id}).select('usedSize');
            const usedSize = userArr.usedSize ?? 0;

            upload(req, res, error => {
                const fileSize = req.file.size;
                const fileSizeInKb = fileSize / 1024;
                const fileSizeInMB = fileSizeInKb / 1024;
                const nextUploadSize = parseFloat(usedSize) + parseFloat(fileSizeInMB);
                if (nextUploadSize > maxFileLimit) {
                    console.error("Can't upload this file, File size is exceeded");
                    next('router');
                } else {
                    next();
                }
            });
        }
    } else {
        next('router');
    }
}

exports.generateToken = async (tokenReqBody) => {
    return jwt.sign(tokenReqBody, process.env.TOKEN_SECRET);
}

// Format phone number to valid format
const phoneUtil = require('google-libphonenumber').PhoneNumberUtil.getInstance();

exports.formatPhoneNumber = async (phoneNumber) => {
    if (!phoneNumber) {
        return "";
    }
    const number = phoneUtil.parse(phoneNumber, process.env.DEFAULT_COUNTRY_CODE);
    return phoneUtil.format(number, PhoneNumberFormat.E164);
}

exports.getJWTToken = async (token) => {
    return jwt.verify(token, process.env.TOKEN_SECRET);
}
