
const express = require('express');
const { addNewPost, getList, editPost, viewPost, deletePost, updateViewCount, soldOut, repost, setAsCover, report } = require('../controllers/salesPost');
const { addLike, getLikeList } = require('../controllers/like');
const {verifyAuthToken, verifyPermission} = require("../../../../../utils/token-util");
const {add} = require("../controllers/like");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Add new record
 */
router.post('/', addNewPost);

/**
 * My post list
 */
router.get('/', getList);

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
 * Update view count
 */
router.patch('/update-view-count/:id', updateViewCount);

/**
 * Add like / Dislike
 */
router.post('/like', addLike);

/**
 * Get like list of a post / comment
 */
router.get('/list', getLikeList);

/**
 * Sold out
 */
router.patch('/sold-out/:id', soldOut);

/**
 * Re-post
 */
router.patch('/re-post/:id', repost);

/**
 * Set as cover image
 */
router.patch('/set-as-cover/:id/:fileId', setAsCover);

/**
 * Report a post
 */
router.patch('/report/:id', report);

module.exports = router;
