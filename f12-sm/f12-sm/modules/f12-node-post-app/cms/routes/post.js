
const express = require('express');
const {
    addNewPost,
    getPostList,
    editPost,
    viewPost,
    deletePost,
    changePublishStatus,
    setAsCover,
    getReportedPostList,
    viewReportedPost
} = require('../controllers/post');
const {verifyAuthToken, verifyPermission} = require("../../../../utils/token-util");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Add new record
 */
router.post('/', addNewPost);

/**
 * Get list
 */
router.get('/', getPostList);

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
 * Get reported post list
 */
router.get('/reported/list', getReportedPostList);

/**
 * Get reported post view
 */
router.get('/reported/view/:id', viewReportedPost);

module.exports = router;
