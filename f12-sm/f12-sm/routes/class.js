const express = require('express');
const { addNew, getList, view, edit, changeStatus, deleteItem } = require('../cms/controller/class');
const { addBatch, batchList, batchEdit, batchView, deleteBatch, linkTeacher,
    linkedSubjectTeacher, editLinkedSubjectTeacher, deleteLinkedSubjectTeacher, divisionsByTeacher
} = require('../cms/controller/division');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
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
 * Change Status
 */
router.patch('/change-status/:id', changeStatus);

/**
 * Delete
 */
router.delete('/:id', deleteItem);

/**
 * Add new batch
 */
router.post('/batch', addBatch);

/**
 * Get batch list
 */
router.get('/batch/list', batchList);

/**
 * Get batch list for teacher
 */
router.get('/division/list', divisionsByTeacher);

/**
 * Edit batch
 */
router.patch('/batch/:id', batchEdit);

/**
 * Get batch view
 */
router.get('/batch/view/:id', batchView);

/**
 * Delete
 */
router.delete('/batch/:id', deleteBatch);

/**
 * Link teachers from division view
 */
router.patch('/batch/link-teacher/:id', linkTeacher);

/**
 * Linked teachers with subject from division view
 */
router.get('/batch/linked-subject-teacher/:id', linkedSubjectTeacher);

/**
 * Edit Linked teachers with subject from division view
 */
router.patch('/batch/edit-linked-subject-teacher/:id', editLinkedSubjectTeacher);

/**
 * Delete Linked teachers with subject from division view
 */
router.delete('/batch/delete-linked-subject-teacher/:id', deleteLinkedSubjectTeacher);

module.exports = router;