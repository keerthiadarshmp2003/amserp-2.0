
const express = require('express');
const { addNewPost, myPosts, editPost, viewPost, deletePost, changePublishStatus, setAsCover, report } = require('../controllers/salesPost');
const {verifyAuthToken, verifyPermission, verifyOrganizationRole} = require("../../../../../utils/token-util");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new record
 */
router.post('/', addNewPost);

/**
 * My post list
 */
router.get('/mine', myPosts);

/**
 * Update details by id
 */
router.patch('/:id', editPost);

/**
 * Get details by id
 */
router.get('/:id', viewPost);

/**
 * Delete by id
 */
router.delete('/:id', deletePost);

/**
 * Publish / Un publish post
 */
router.patch('/publish/:id', changePublishStatus);

/**
 * Set as cover image
 */
router.patch('/set-as-cover/:id/:fileId', setAsCover);

/**
 * Report a post
 */
router.patch('/report/:id', report);

module.exports = router;
