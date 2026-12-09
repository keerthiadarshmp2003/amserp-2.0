const express = require('express');
const { addNew, getList, view, edit, deleteItem, changeStatus } = require('../cms/controller/subject');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new item
 */
router.post('/', addNew);

/**
 * Get list
 */
router.get('/', getList);

/**
 * View
 */
router.get('/:id', view);

/**
 * Edit
 */
router.patch('/:id', edit);

/**
 * Delete
 */
router.delete('/:id', deleteItem);

/**
 * Change Status
 */
router.patch('/change-status/:id', changeStatus);

module.exports = router;