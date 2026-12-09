const express = require('express');
const router = express.Router();
const postModule = require('./app/user/routes/salesPost');
const cmsPostModule = require('./cms/routes/salesPost');

router.use('/user/sales-post', postModule);
router.use('/cms/sales-post', cmsPostModule);

module.exports = router;