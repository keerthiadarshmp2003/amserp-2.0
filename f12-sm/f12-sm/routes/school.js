const express = require('express');
const { addHouse, houseList, houseView, editHouse, deleteHouse } = require('../cms/controller/house');
const { addCategory, categoryList, categoryView, editCategory, deleteCategory } = require('../cms/controller/category');
const { addReligion, religionList, religionView, editReligion, deleteReligion } = require('../cms/controller/religion');
const { addCaste, casteList, casteView, editCaste, deleteCaste } = require('../cms/controller/caste');
const { addFeeWaiverCategory, feeWaiverCategoryList, feeWaiverCategoryView, editFeeWaiverCategory, deleteFeeWaiverCategory } = require('../cms/controller/feeWaiverCategory');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const {classWorks, viewClassWork, homeworks, viewHomework} = require("../cms/controller/parent");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new item
 */
router.post('/house', addHouse);

/**
 * Get list
 */
router.get('/house', houseList);

/**
 * View
 */
router.get('/house/:id', houseView);

/**
 * Edit
 */
router.patch('/house/:id', editHouse);

/**
 * Delete Item
 */
router.delete('/house/:id', deleteHouse);

/**
 * Add new item
 */
router.post('/category', addCategory);

/**
 * Get list
 */
router.get('/category', categoryList);

/**
 * View
 */
router.get('/category/:id', categoryView);

/**
 * Edit
 */
router.patch('/category/:id', editCategory);

/**
 * Delete Item
 */
router.delete('/category/:id', deleteCategory);

/**
 * Add new item
 */
router.post('/religion', addReligion);

/**
 * Get list
 */
router.get('/religion', religionList);

/**
 * View
 */
router.get('/religion/:id', religionView);

/**
 * Edit
 */
router.patch('/religion/:id', editReligion);

/**
 * Delete Item
 */
router.delete('/religion/:id', deleteReligion);

/**
 * Add new item
 */
router.post('/caste', addCaste);

/**
 * Get list
 */
router.get('/caste', casteList);

/**
 * View
 */
router.get('/caste/:id', casteView);

/**
 * Edit
 */
router.patch('/caste/:id', editCaste);

/**
 * Delete Item
 */
router.delete('/caste/:id', deleteCaste);

/**
 * Add new item
 */
router.post('/fee-waiver-category', addFeeWaiverCategory);

/**
 * Get list
 */
router.get('/fee-waiver-category', feeWaiverCategoryList);

/**
 * View
 */
router.get('/fee-waiver-category/:id', feeWaiverCategoryView);

/**
 * Edit
 */
router.patch('/fee-waiver-category/:id', editFeeWaiverCategory);

/**
 * Delete Item
 */
router.delete('/fee-waiver-category/:id', deleteFeeWaiverCategory);

module.exports = router;