const express = require('express');
const router = express.Router();
const cmsCampaignModule = require('./cms/routes/campaign');

router.use('/cms', cmsCampaignModule);

module.exports = router;
