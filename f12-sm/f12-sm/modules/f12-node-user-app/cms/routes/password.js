const express = require('express');
const { userPasswordRequest, resetPassword, changePassword } = require('../controllers/password');
const router = express.Router();
const { verifyAuthToken, verifyPermission } = require('../../utils/token-util');

/**
 * Login to the CMS system
 */
router.post('/forgot', userPasswordRequest);

/**
 * Login to the CMS system
 */
router.post('/reset', resetPassword);

/**
 * Login to the CMS system
 */
router.patch('/change', changePassword);

module.exports = router;