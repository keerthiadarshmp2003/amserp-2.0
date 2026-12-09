
const express = require('express');
const { verifySchool, addMember, editMember, viewMember, deleteMember, checkUser, hasUserInOrg,
    getList, view, edit, organizations,
    switchOrganization, orgMembers, getSelfProfile, getCelebrationList,
    calendarView, dashboardView, getDesignationList, loginAppUser } = require('../../user/controllers/organization');

const { addDirectMember, getMembers, membershipEdit, markAsPaid, membershipDelete, checkUserOrg } = require('../../user/controllers/organizationMember');
const router = express.Router();

/**
 * Login App User
 */
router.post('/login', loginAppUser);

/**
 * Add Organization Member
 */
router.get('/verify/school', verifySchool);

const {verifyAuthToken, verifyPermission, verifyOrganizationRole} = require("../../../../f12-node-user-app/utils/token-util");

/*
router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));
*/


/**
 * List organizations
 */
router.get('/', getList);

/**
 * List clubz
 */
router.get('/list', organizations);

/**
 * View organization
 */
router.get('/view', view);

/**
 * Edit organization
 */
router.patch('/', edit);

/**
 * Add Organization Member
 */
router.post('/member', addMember);

/**
 * Edit Organization Member
 */
router.patch('/member/:memberId', editMember);

/**
 * Dashboard View
 */
router.get('/dashboard-view', dashboardView);

/**
 * List Organization Members
 */
router.get('/members', orgMembers);

/**
 * View Organization Member
 */
router.get('/member/:id/:memberId', viewMember);

/**
 * Delete Organization Member
 */
router.delete('/member/:id', deleteMember);

/**
 * Check user exist or not
 */
router.get('/check/user', checkUser);

/**
 * Check user exist or not in any org
 */
router.get('/check/org-user', hasUserInOrg);

/**
 * Check org user exist or not
 */
router.get('/check/user-org', checkUserOrg);

/**
 * Switch organization
 */
router.patch('/switch/org/:id', switchOrganization);

/**
 * User Profile
 */
router.get('/profile', getSelfProfile);

/**
 * Celebration list
 */
router.get('/celebration-list', getCelebrationList);

/**
 * Calendar
 */
router.get('/calendar', calendarView);

/**
 * Add member
 */
router.post('/add-member', addDirectMember);

/**
 * List organization members
 */
router.get('/membership', getMembers);

/**
 * Edit organization membership
 */
router.patch('/membership/:id', membershipEdit);

/**
 * Delete organization membership
 */
router.delete('/membership/:id', membershipDelete);

/**
 * Mark As Paid
 */
router.patch('/membership/mark-as-paid/:id', markAsPaid);

/**
 * Designation list
 */
router.get('/designation-list', getDesignationList);

module.exports = router;
