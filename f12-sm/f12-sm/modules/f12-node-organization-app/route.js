const express = require('express');
const router = express.Router();
const cmsOrganizationModule = require('./cms/routes/organization');
const cmsOrganizationClientModule = require('./cms/routes/client');
const organizationLoginModule = require('./app/user/routes/login');
const userOrganizationModule = require('./app/user/routes/organization');
const userPaymentModule = require('./app/user/routes/payment');
const appOrganizationModule = require('./app/user/routes/organization');

router.use('/cms/organization', cmsOrganizationModule);
router.use('/client', cmsOrganizationClientModule);
router.use('/member', organizationLoginModule);
router.use('/user/organization', userOrganizationModule);
router.use('/user/payment', userPaymentModule);
router.use('/app', appOrganizationModule);

module.exports = router;