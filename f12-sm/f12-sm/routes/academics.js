const express = require('express');
const { addNew, getList, view, edit, deleteItem, changeStatus, getLatestAcademicData } = require('../cms/controller/academics');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole } = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Get list
 */
router.get('/', getList);

/**
 * Add new item
 */
router.post('/', addNew);

/**
 * View
 */
router.get('/:id', view);

/**
 * edit
 */
router.patch('/:id', edit);

/**
 * Change Status
 */
router.patch('/change-status/:id', changeStatus);

/**
 * Delete
 */
router.delete('/:id', deleteItem);

/**
 * Get academic data by login Org id
 */
router.get('/latest/data', getLatestAcademicData);


module.exports = router;