const express = require('express');
const { loginUser, verifyOtp, sendOTP, logoutUser, submit } = require('../controllers/login');
const router = express.Router();
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../../../../f12-node-user-app/utils/token-util');
const {addOrgDetails} = require("../controllers/organization");
/**
 * Submit Contact us
 */
router.post('/submit', submit);

/**
 * Login to the Organization
 */
router.post('/login', loginUser);

/**
 * Resend OTP
 */
router.post('/send-otp', sendOTP);

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Login to the Organization
 */
/*
router.post('/add-data', addOrgDetails);
*/

/**
 * Login to the Organization
 */
router.post('/otp/verify', verifyOtp);

/**
 * Logout the user from system
 */
router.post('/logout', logoutUser);


module.exports = router;