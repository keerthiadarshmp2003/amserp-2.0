const { setItem, getItem } = require('../utils/cache');
const User = require("../models/User");
const OrganizationMemberLink = require('../../f12-node-organization-app/models/OrganizationMemberLink');
const moment = require("moment-timezone");
const logger = require("../utils/logger");

async function getLoggedUserId(userId) {

    try {
        const getUserId = await getItem(userId);
        if (!getUserId || (process.env.IS_LOCAL_ENVIRONMENT && process.env.IS_LOCAL_ENVIRONMENT == 'true')) {
            const result = await User.findOne({id: userId}).exec();
            if (result) {
                await setItem(userId, result._id);
            }
            return result?result._id:null;
        } else {
            return getUserId;
        }

    } catch (exception) {
        return null;
    }
}

async function checkIfLoggedIn(userId) {

    const user = await User.findOne({ id: userId }).select('id').exec();
    let result = false;
    if (user && user.isLoggedIn) {
        result = true;
    }
    return result;
}

async function isTeacher(userId, orgId) {

    const user = await User.findOne({ id: userId }).select('_id').exec();
    const orgMember = await OrganizationMemberLink.countDocuments({ user: user._id, orgId : orgId, role: 'TEACHER' }).exec();
    let result = false;
    if (orgMember) {
        result = true;
    }
    return result;
}

async function convertTime(timezone = process.env.TZ, time) {
    try {
        return moment.utc(time).tz(timezone).format('YYYY-MM-DD HH:mm:ss');
    } catch (exception) {
        return false;
    }
}

module.exports.getLoggedUserId = getLoggedUserId;
module.exports.checkIfLoggedIn = checkIfLoggedIn;
module.exports.isTeacher = isTeacher;
module.exports.convertTime = convertTime;
