
const express = require('express');
const {
    getPostList,
    viewPost,
    deletePost,
    getReportedPostList,
    viewReportedPost
} = require('../controllers/post');
const {verifyAuthToken, verifyPermission} = require("../../../../utils/token-util");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Get list
 */
router.get('/', getPostList);

/**
 * Get details by id
 */
router.get('/:id', viewPost);

/**
 * Delete by id
 */
router.delete('/:id', deletePost);

/**
 * Get reported post list
 */
router.get('/reported/list', getReportedPostList);

/**
 * Get reported post view
 */
router.get('/reported/view/:id', viewReportedPost);

module.exports = router;
