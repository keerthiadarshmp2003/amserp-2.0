const express = require('express');
const { changeMobileNumber, verifyUpdatePhoneOtp, deactivateUser, activateUser, reportProfile, getAllReportedProfiles,
    getReportedProfileById, disableProfileByReportId } = require('../controllers/profile-action');
const router = express.Router();
const { verifyAuthToken, verifyPermission, verifyOrganizationRole } = require('../../utils/token-util');
router.post('/change-mobile', [verifyAuthToken, verifyOrganizationRole], changeMobileNumber);

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Deactivate a user profile
 */
router.post('/deactivate/:userId', deactivateUser);

/**
 * Activate a user profile
 */
router.post('/activate/:userId', activateUser);

/**
* Report user profile for bad content
*/
router.post('/report', reportProfile);

/**
* Get all reported profiles
*/
router.get('/report', getAllReportedProfiles);

/**
* Get reported profile by userId
*/
router.get('/report/:userId', getReportedProfileById);

/**
* Disable a profile by reportId and send notification to user
*/
router.get('/disable/:reportId', disableProfileByReportId);

/**
 * Change user mobile number
 */
/*router.post('/change-mobile', [verifyAuthToken, verifyOrganizationRole], changeMobileNumber);*/

/**
 * Verity OTP
 */
router.post('/verify-mobile-otp', [verifyAuthToken, verifyOrganizationRole], verifyUpdatePhoneOtp);

module.exports = router;