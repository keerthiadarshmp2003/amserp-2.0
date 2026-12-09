const express = require('express');
const { verifyAuthToken, verifyPermission } = require('../modules/f12-node-user-app/utils/token-util');
const { sendNotification, sendOTPNotification, enableNotification, getNotification, sendChatNotification } = require("../controllers/notification");
const {getFeeDueByDate} = require("../cms/library/base");
const router = express.Router();

/**
 * Send Push Notification
 */
router.post('/send', sendNotification);

/**
 * Send OTP
 */
router.post('/send/otp', sendOTPNotification);

/**
 * Enable Notification
 */
router.patch('/enable-notification', [verifyAuthToken, verifyPermission], enableNotification);

/**
 * Get Notification
 */
router.get('/view', [verifyAuthToken, verifyPermission], getNotification);

/**
 * Send Notification
 */
router.post('/send-notification', [verifyAuthToken, verifyPermission], sendChatNotification);

/**
 * Send Notification - FEE DUE
 */
router.post('/due-send-notification', [verifyAuthToken], getFeeDueByDate);

module.exports = router;