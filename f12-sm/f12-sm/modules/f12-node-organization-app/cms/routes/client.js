
const express = require('express');
const { addItem, edit, view, getList, deleteItem } = require('../controllers/client');
const {verifyAuthToken, verifyPermission} = require("../../../f12-node-user-app/utils/token-util");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Add item
 */
router.post('/', addItem);

/**
 * List items
 */
router.get('/', getList);

/**
 * Edit item
 */
router.patch('/:id', edit);

/**
 * View item
 */
router.get('/:id', view);

/**
 * Delete item
 */
router.delete('/:id', deleteItem);

module.exports = router;
