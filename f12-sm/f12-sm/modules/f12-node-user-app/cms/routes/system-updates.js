const express = require('express');
const { checkStackStatus, applyStackUpdates, getWorkflowStatus } = require('../controllers/system-updates');
const { verifyAuthToken, verifyPermission } = require('../../utils/token-util');

const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

router.get('/check', checkStackStatus);
router.get('/status', getWorkflowStatus);
router.post('/apply', applyStackUpdates);

module.exports = router;
