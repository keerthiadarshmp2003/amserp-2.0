const express = require('express');
const { loginUser, getDashboardData, logoutUser, addNewUser, getMyProfile,
    updateMyProfile, viewUserProfile, verifyNewUser, importMembers, saveImportedUsers } = require('../controllers/cms-user');
const { getAppUserList } = require('../controllers/profile-section');
const { list, view } = require('../controllers/feedback');
const { forgotPassword, resendOTP, updatePassword, loginWithEmail } = require('../../app/controllers/user');
const router = express.Router();
const { verifyAuthToken, verifyPermission } = require('../../utils/token-util');

/**
 * Login to the CMS system
 */
router.post('/login', loginUser);

/**
 * Login to the CMS system
 */
router.post('/login-email', [verifyAuthToken, verifyPermission], loginWithEmail);

/**
 * Forgot Password
 */
router.post('/forgot-password', forgotPassword);

/**
 * Resend OTP
 */
router.post('/resend-otp', resendOTP);

/**
 * Update user password
 */
router.patch('/update-password', [verifyAuthToken, verifyPermission], updatePassword);

/**
 * Logout from the CMS system
 */
router.post('/logout', [verifyAuthToken, verifyPermission], logoutUser);

/**
* Add new admin user to the CMS system
*/
router.post('/', [verifyAuthToken, verifyPermission], addNewUser);

/**
* Verify the newly added CMS user
*/
router.get('/verify/:token', verifyNewUser);

/**
* View my profile for Admin users
*/
router.get('/', [verifyAuthToken, verifyPermission], getMyProfile);

/**
* Update my profile for Admin users
*/
router.patch('/', [verifyAuthToken, verifyPermission], updateMyProfile);

/**
* View user profile for other roles
*/
router.get('/view/:id', [verifyAuthToken, verifyPermission], viewUserProfile);

/**
* Get list of all users filtered by role
*/
router.get('/list', [verifyAuthToken, verifyPermission], getAppUserList);

/**
 * Get dashboard data
 */
router.get('/dashboard', [verifyAuthToken, verifyPermission], getDashboardData);

/**
 * Get feedback list
 */
router.get('/feedback', [verifyAuthToken, verifyPermission], list);

/**
 * Get feedback data
 */
router.get('/feedback/:id', [verifyAuthToken, verifyPermission], view);

/**
 * Import Users
 */
router.post('/import/members', [verifyAuthToken, verifyPermission], importMembers);

/**
 * Import Users
 */
router.post('/import/members-save', [verifyAuthToken, verifyPermission], saveImportedUsers);

module.exports = router;