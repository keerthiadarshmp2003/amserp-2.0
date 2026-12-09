const express = require('express');
const { addNew, getList, view, edit, changeStatus, deleteItem, modules, permissionList, savePermission } = require('../controllers/role');
const { verifyAuthToken, verifyOrganizationRole} = require('../../utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
//router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Get list
 */
router.get('/', getList);

/**
 * Add new item
 */
router.post('/', addNew);

/**
 * Edit item
 */
router.patch('/:id', edit);

/**
 * View
 */
router.get('/:id', view);

/**
 * Change Status
 */
router.patch('/change-status/:id', changeStatus);

/**
 * Delete
 */
router.delete('/:id', deleteItem);

/**
 * Module list
 */
router.get('/organization/module/list', modules);

/**
 * Permission by module
 */
router.get('/organization/module/permission/:id', permissionList);

/**
 * Save permission to role
 */
router.post('/organization/module/permission', savePermission);

module.exports = router;