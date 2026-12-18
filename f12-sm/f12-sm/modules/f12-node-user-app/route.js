const express = require('express');
const router = express.Router();

const profileModule = require('./cms/routes/profile');
const actionsModule = require('./cms/routes/actions');
const cmsModule = require('./cms/routes/cms');
const cmsPasswordModule = require('./cms/routes/password');
const cmsRoleModule = require('./cms/routes/role');
const cmsEmployeeModule = require('./cms/routes/employee');
const cmsSystemUpdatesModule = require('./cms/routes/system-updates');

const appUserModule = require('./app/routes/user')


router.use('/profile', profileModule);
router.use('/actions', actionsModule);
router.use('/cms', cmsModule);
router.use('/cms/password', cmsPasswordModule);
router.use('/cms/role', cmsRoleModule);
router.use('/cms/employee', cmsEmployeeModule);
router.use('/cms/system-updates', cmsSystemUpdatesModule);

router.use('/app', appUserModule);

module.exports = router;