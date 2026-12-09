const { getFullSelfProfile, getAppUserList, getFullAnotherProfile, getUser } = require('../controllers/profile-section');
const express = require('express');
const router = express.Router();
const { verifyAuthToken, verifyPermission } = require('../../utils/token-util');

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/** 
 * Get full self profile with profile sections
 */
router.get('/', getFullSelfProfile);

/** 
 * Get list of available users with their basic profile
 */
router.get('/list', getAppUserList);

/** 
 * Get list of available users with their basic profile
 */
router.get('/list/:userId', getFullAnotherProfile);

/**
 * View user
 */
router.get('/view/:id', getUser);

module.exports = router;