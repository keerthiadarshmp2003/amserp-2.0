const express = require('express');
const { addItem, getList, view, deleteItem } = require('../cms/controller/feeWaiver');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new item
 */
router.post('/', addItem);

/**
 * Get list
 */
router.get('/', getList);

/**
 * View Fee Waiver
 */
router.get('/:id', view);

/**
 * Delete Fee Waiver
 */
router.delete('/:id', deleteItem);

module.exports = router;
