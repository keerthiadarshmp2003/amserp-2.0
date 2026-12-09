
const express = require('express');
const { addOrganization, getList, view, edit, changeStatus, hideInUser, deleteOrg, orgMembers,
    addMember, viewMember, editMember, changeMemberStatus, deleteMember, checkUser, updateRole, checkOrgUser, switchOrganization
} = require('../controllers/organization');

const { addSettings, settingList, editSettings, deleteSettings } = require('../controllers/settings');
const { addConfig, configList, configValueList, editConfig, deleteConfigValue } = require('../controllers/config');
const {verifyAuthToken, verifyPermission, verifyOrganizationRole} = require("../../../../modules/f12-node-user-app/utils/token-util");

const router = express.Router();
router.use((req, res, next) => verifyAuthToken(req, res, next));

/**
 * Add new record
 */
router.post('/', [verifyAuthToken, verifyPermission], addOrganization);

/**
 * Get list
 */
router.get('/list', getList);

/**
 * View organization
 */
router.get('/view/:id', [verifyAuthToken, verifyPermission], view);

/**
 * Edit organization
 */
router.patch('/:id', [verifyAuthToken, verifyPermission], edit);

/**
 * Switch organization
 */
router.patch('/switch/:id', [verifyAuthToken, verifyPermission], switchOrganization);

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * View organization
 */
router.get('/view', [verifyAuthToken, verifyOrganizationRole], view);

/**
 * Edit organization
 */
router.patch('/:id', [verifyAuthToken, verifyPermission], edit);

/**
 * Change organization status
 */
router.patch('/change-status/:id', changeStatus);

/**
 * hide in user app organization
 */
router.patch('/hide/:id', hideInUser);

/**
 * Delete Organization
 */
router.delete('/:id', deleteOrg);

/**
 * List Organization Members
 */
router.get('/member/list', orgMembers);

/**
 * Add Organization Member
 */
router.post('/member', addMember);

/**
 * Edit Organization Member
 */
router.patch('/member/:id/:memberId', editMember);

/**
 * View Organization Member
 */
router.get('/member/:id/:memberId', viewMember);

/**
 * Change organization status
 */
router.patch('/member/change-status/:id', changeMemberStatus);

/**
 * Update Role
 */
router.post('/member/update-role/:userId', updateRole);

/**
 * Delete Organization Member
 */
router.delete('/member/:id', deleteMember);

/**
 * Check user exist or not
 */
router.get('/check/user', checkUser);

/**
 * Check org user exist or not
 */
router.get('/check/org-user', checkOrgUser);

/**
 * Add settings
 */
router.post('/settings/:id', addSettings);

/**
 * Setting list
 */
router.get('/settings/:id', settingList);

/**
 * Edit Settings
 */
router.patch('/settings/:id', editSettings);

/**
 * Delete Settings
 */
router.delete('/settings/:orgId/:id', deleteSettings);

/**
 * Add config
 */
router.post('/config', addConfig);

/**
 * List config keys
 */
router.get('/config', configList);

/**
 * List config values
 */
router.get('/config/view', configValueList);

/**
 * Edit config value
 */
router.patch('/config/:id', editConfig);

/**
 * Delete config value
 */
router.patch('/config/remove/:id', deleteConfigValue);

module.exports = router;
