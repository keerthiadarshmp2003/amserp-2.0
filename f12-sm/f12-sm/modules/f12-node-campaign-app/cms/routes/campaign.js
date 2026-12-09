
const express = require('express');
const { addCampaign, getList, view, edit, changeStatus, deleteCampaign, linkUser, getAudience
} = require('../controllers/campaign');

const {verifyAuthToken, verifyOrganizationRole} = require("../../../../modules/f12-node-user-app/utils/token-util");

const router = express.Router();
router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new record
 */
router.post('/', addCampaign);

/**
 * Get list
 */
router.get('/', getList);

/**
 * View Campaign
 */
router.get('/:id', view);

/**
 * Edit Campaign
 */
router.patch('/:id', edit);

/**
 * Delete Campaign
 */
router.delete('/:id', deleteCampaign);

/**
 * Add Users to Campaign
 */
router.patch('/link-user/:id', linkUser);

/**
 * List of audience
 */
router.get('/audience/:id', getAudience);

module.exports = router;
