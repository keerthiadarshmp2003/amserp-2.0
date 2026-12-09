
const express = require('express');
const { addPayment, getList, view, deletePayment, memberPeriodCron } = require('../../user/controllers/payment');
const {verifyAuthToken, verifyPermission, verifyOrganizationRole} = require("../../../../f12-node-user-app/utils/token-util");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add Payment
 */
router.post('/', addPayment);

/**
 * Payment List
 */
router.get('/', getList);

/**
 * Payment View
 */
router.get('/view/:id', view);

/**
 * Payment Delete
 */
router.delete('/:id', deletePayment);

/**
 * CRON
 */
router.get('/member-period-cron', memberPeriodCron);

module.exports = router;