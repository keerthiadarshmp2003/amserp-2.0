const express = require('express');
const { getUniqueId, addNew, getList, view, edit, deleteStudent, changeStatus, updateDivision, importStudents, importedFiles,
    saveImportItem, importingStudents, saveImportStudents, promoteStudents, shuffleStudents, viewImport, exportStudents,
    updateImportStudents, withdrawStudent
} = require('../cms/controller/student');
const { attendanceList, markAttendance, attendances, attendanceView, editAttendance, absenteesReport } = require('../cms/controller/attendance');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const {classWorks, viewClassWork, homeworks, viewHomework} = require("../cms/controller/parent");
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Get uniqueId
 */
router.get('/student/unique', getUniqueId);

/**
 * Add new item
 */
router.post('/', addNew);

/**
 * Get list
 */
router.get('/', getList);

/**
 * View
 */
router.get('/:id', view);

/**
 * Export
 */
router.get('/export/students', exportStudents);

/**
 * Edit
 */
router.patch('/:id', edit);

/**
 * Update division
 */
router.patch('/update-division/:id', updateDivision);

/**
 * Change Status
 */
router.delete('/:id', deleteStudent);

/**
 * Change Status
 */
router.patch('/change-status/:id', changeStatus);

/**
 * Change Status
 */
router.get('/attendance/list', attendanceList);

/**
 * Change Status
 */
router.get('/attendance/view', attendances);

/**
 * Attendance View
 */
router.get('/attendance/view/:id', attendanceView);

/**
 * Change Status
 */
router.get('/attendance/absentees-report', absenteesReport);

/**
 * Change Status
 */
router.post('/attendance', markAttendance);

/**
 * Edit attendance
 */
router.patch('/attendance/:id', editAttendance);

/**
 * Student's classwork
 */
router.get('/classwork/list', classWorks);

/**
 * Student's classwork view
 */
router.get('/classwork/view/:id', viewClassWork);

/**
 * Student's homework
 */
router.get('/homework/list', homeworks);

/**
 * Student's homework view
 */
router.get('/homework/view/:id', viewHomework);

/**
 * Import students
 */
router.post('/import/students', importStudents);

/**
 * Importing students
 */
router.get('/import/students/:id', importingStudents);

/**
 * Imported files
 */
router.get('/import/files', importedFiles);

/**
 * Imported file view - basic details
 */
router.get('/import/files/:id', viewImport);

/**
 * Importing students
 */
router.post('/import/students/save', saveImportStudents);

/**
 * Saving students
 */
router.post('/import/save', saveImportItem);

/**
 * Import students
 */
router.post('/import/students/update', updateImportStudents);
/**
 * Promote students
 */
router.post('/promote/students', promoteStudents);

/**
 * Shuffle students
 */
router.post('/shuffle/students', shuffleStudents);

/**
 * Withdraw student
 */
router.patch('/withdraw/:id', withdrawStudent);

module.exports = router;