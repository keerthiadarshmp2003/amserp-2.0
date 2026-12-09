const express = require('express');
const { addNew, getList, view, edit, changeStatus, deleteItem, modules, permissionList, savePermission, employeeDocList,
    addQualification, editQualification, deleteQualification,
    addExperience, editExperience, deleteExperience,
    addSkill, editSkill, deleteSkill} = require('../controllers/employee');

const { verifyAuthToken, verifyOrganizationRole} = require('../../utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Get list
 */
router.get('/', getList);

/**
 * Add new item
 */
router.post('/', addNew);

/**
 * Edit item
 */
router.patch('/:id', edit);

/**
 * View
 */
router.get('/:id', view);

/**
 * Delete
 */
router.delete('/:id', deleteItem);

/**
 * Employee document list
 */
router.get('/document-list/:id', employeeDocList);

/**
 * Add Qualification
 */
router.patch('/add-qualification/:id', addQualification);

/**
 * Edit Qualification
 */
router.patch('/edit-qualification/:id/:qualificationId', editQualification);

/**
 * Delete Qualification
 */
router.delete('/delete-qualification/:id/:qualificationId', deleteQualification);

/**
 * Add Experience
 */
router.patch('/add-experience/:id', addExperience);

/**
 * Edit Experience
 */
router.patch('/edit-experience/:id/:experienceId', editExperience);

/**
 * Delete Experience
 */
router.delete('/delete-experience/:id/:experienceId', deleteExperience);

/**
 * Add Skill
 */
router.patch('/add-skill/:id', addSkill);

/**
 * Edit Skill
 */
router.patch('/edit-skill/:id/:skillId', editSkill);

/**
 * Delete Skill
 */
router.delete('/delete-skill/:id/:skillId', deleteSkill);


module.exports = router;