
const express = require('express');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../../utils/token-util');

const { forgotPassword, loginWithEmail, updatePassword, resendOTP, initGuestUser, onBoardUser, loginUser, sendOTP, verifyOtp, logoutUser, deleteAccount,
    deleteAccountSubmit } = require('../controllers/user');
const {
    updateSelfProfile,
    updateEmail,
    //updatePassword,
    updateRole,
    getSelfProfile
} = require("../../cms/controllers/profile-section");
const router = express.Router();

/**
 * Initialize a guest user on first opening of mobile
 */
/*router.post('/init', initGuestUser);*/

/**
 * Forgot Password
 */
router.post('/forgot-password', forgotPassword);

/**
 * Resend OTP
 */
router.post('/resend-otp', resendOTP);


router.use((req, res, next) => verifyAuthToken(req, res, next));
//router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Resend OTP
 */
router.post('/resend-otp', [/*appCheckVerification, */verifyAuthToken, verifyPermission], resendOTP);

/**
 * Login With Email
 */
router.post('/login-email', [verifyAuthToken, verifyPermission], loginWithEmail);

/**
 * On-board app user with user's personal data
 */
router.post('/onboarding', onBoardUser);

/**
 * Login
 */
router.post('/login', loginUser);

/**
 * Resend OTP
 */
router.post('/send-otp', sendOTP);

/**
 * Verify OTP
 */
router.post('/otp/verify', verifyOtp);

/**
 * Update user profile by user token
 */
router.patch('/', [verifyAuthToken, verifyPermission], updateSelfProfile);

/**
 * Update user email (Send password)
 */
router.patch('/update-email', [verifyAuthToken, verifyPermission], updateEmail);

/**
 * Update user password
 */
router.patch('/update-password', [verifyAuthToken, verifyPermission], updatePassword);

/**
 * Update user role
 */
router.patch('/role/update', [verifyAuthToken, verifyPermission], updateRole);

/**
 * Get user details by user token
 */
router.get('/', getSelfProfile);

/**
 * Logout the user from system
 */
router.post('/logout', logoutUser);

/**
 * Send OTP to delete account
 */
router.post('/delete-account', deleteAccount);

/**
 * Submit reason to delete account
 */
router.patch('/delete-account-submit', deleteAccountSubmit);

module.exports = router;
