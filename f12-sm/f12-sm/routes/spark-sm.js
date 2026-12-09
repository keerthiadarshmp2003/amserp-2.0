const express = require('express');
const { dashboard, childrenDashboard, birthdays, likeBirthday, sendGift, notifications, children } = require('../cms/controller/base');
const { cmsDashboard, cmsTeacherDashboard, teacherLibrary } = require('../cms/controller/dashboard');
const { childDiary, classWorks, viewClassWork, homeworks, viewHomework,
    studyMaterials, gallery, notices, albumAction,
    subjects, studentProfile, attendance
} = require('../cms/controller/parent');
const { syllabus, timetable } = require('../cms/controller/class');
const { feeCategories, subFeeCategories, feeTypes, feeStudents, viewFeeDetails, feeReceipts, generateReport,
    getFeeData, feeCategoriesByStudent, subFeeCategoriesByStudent, feeListByStudent, receiptsByStudent, addPayment, feeCollectionForApp } = require('../app/controller/fee');

const { assignedClasses, studentList, attendanceReport, assets, getSubjects } = require('../cms/controller/teacher');

const { markAttendance, editAttendance} = require('../cms/controller/attendance');

const { verifyAuthToken, verifyPermission, verifyOrganizationRole } = require('../modules/f12-node-user-app/utils/token-util');
const {savePayment} = require("../cms/controller/feeCollection");
const router = express.Router();

/*
router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));
*/

/**
 * Get signed url based on filename
 */
router.get('/dashboard', dashboard);

/**
 * Get signed url based on filename
 */
router.get('/children/dashboard', [verifyAuthToken, verifyOrganizationRole], childrenDashboard);

/**
 * Get signed url based on filename
 */
router.get('/children/syllabus/:id', [verifyAuthToken, verifyOrganizationRole], syllabus);

/**
 * Get signed url based on filename
 */
router.get('/children/timetable/:id', [verifyAuthToken, verifyOrganizationRole], timetable);

/**
 * Get signed url based on filename
 */
router.get('/children', children);

/**
 * Get signed url based on filename
 */
router.get('/birthdays', [verifyAuthToken, verifyOrganizationRole], birthdays);

/**
 * Get signed url based on filename
 */
router.post('/like-birthday', [verifyAuthToken, verifyOrganizationRole], likeBirthday);

/**
 * Get signed url based on filename
 */
router.post('/send-gift', [verifyAuthToken, verifyOrganizationRole], sendGift);

/**
 * Get signed url based on filename
 */
router.get('/notifications', notifications);

//TA

/**
 * Get signed url based on filename
 */
router.get('/assets', [verifyAuthToken, verifyOrganizationRole], assets);

/**
 * Get signed url based on filename
 */
router.get('/assigned-classes', [verifyAuthToken, verifyOrganizationRole], assignedClasses);

/**
 * Get signed url based on filename
 */
router.get('/student-list', studentList);

/**
 * Get signed url based on filename
 */
router.get('/attendance-report', [verifyAuthToken, verifyOrganizationRole], attendanceReport);

/**
 * Get signed url based on filename
 */
router.post('/mark-attendance', [verifyAuthToken, verifyOrganizationRole], markAttendance);

router.patch('/attendance/:id', [verifyAuthToken, verifyOrganizationRole], editAttendance);

/**
 * Get signed url based on filename
 */
router.get('/subjects', [verifyAuthToken, verifyOrganizationRole], getSubjects);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories', [verifyAuthToken, verifyOrganizationRole], feeCategories);

/**
 * Get signed url based on filename
 */
router.get('/sub-fee-categories', [verifyAuthToken, verifyOrganizationRole], subFeeCategories);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories/:id', [verifyAuthToken, verifyOrganizationRole], feeTypes);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories/students/:id', [verifyAuthToken, verifyOrganizationRole], feeStudents);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories/view/:id', [verifyAuthToken, verifyOrganizationRole], viewFeeDetails);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories/receipts/:id', [verifyAuthToken, verifyOrganizationRole], feeReceipts);

/**
 * Get signed url based on filename
 */
router.get('/fee-categories/receipts/generate/:id', [verifyAuthToken, verifyOrganizationRole], generateReport);

//PA
/**
 * Get signed url based on filename
 */
router.get('/child/diary', [verifyAuthToken, verifyOrganizationRole], childDiary);

/**
 * Get signed url based on filename
 */
router.get('/child/classworks', [verifyAuthToken, verifyOrganizationRole], classWorks);

/*
 * Get signed url based on filename
 */
router.get('/child/classwork/:id', [verifyAuthToken, verifyOrganizationRole], viewClassWork);

/**
 * Get signed url based on filename
 */
router.get('/child/homeworks', [verifyAuthToken, verifyOrganizationRole], homeworks);

/**
 * Get signed url based on filename
 */
router.get('/child/homework/:id', [verifyAuthToken, verifyOrganizationRole], viewHomework);

/**
 * Get signed url based on filename
 */
router.get('/child/study-materials', [verifyAuthToken, verifyOrganizationRole], studyMaterials);

/**
 * Get signed url based on filename
 */
router.get('/child/gallery', [verifyAuthToken, verifyOrganizationRole], gallery);

/**
 * Get signed url based on filename
 */
router.get('/child/notices', [verifyAuthToken, verifyOrganizationRole], notices);

/**
 * Get signed url based on filename
 */
router.get('/child/subjects', [verifyAuthToken, verifyOrganizationRole], subjects);

/**
 * Get signed url based on filename
 */
router.post('/child/album', albumAction);

/**
 * Get signed url based on filename
 */
router.get('/child/fee', [verifyAuthToken, verifyOrganizationRole], getFeeData);

/**
 * Get signed url based on filename
 */
router.get('/child/fee-categories', [verifyAuthToken, verifyOrganizationRole], feeCategoriesByStudent);

/**
 * Get signed url based on filename
 */
router.get('/child/sub-fee-categories', [verifyAuthToken, verifyOrganizationRole], subFeeCategoriesByStudent);

/**
 * Get signed url based on filename
 */
router.get('/child/fee/list', [verifyAuthToken, verifyOrganizationRole], feeListByStudent);

/**
 * Get signed url based on filename
 */
router.get('/child/receipt/list', [verifyAuthToken, verifyOrganizationRole], receiptsByStudent);

/**
 * Get signed url based on filename
 */
router.get('/child/fee-categories/:id', [verifyAuthToken, verifyOrganizationRole], feeTypes);

/**
 * Get signed url based on filename
 */
router.get('/child/receipts/generate/:id', [verifyAuthToken, verifyOrganizationRole], generateReport);

/**
 * Get signed url based on filename
 */
router.get('/child/fee-collection/:id', [verifyAuthToken, verifyOrganizationRole], feeCollectionForApp);

/**
 * Get signed url based on filename
 */
router.post('/child/add-payment', [verifyAuthToken, verifyOrganizationRole], addPayment);

/**
 * Get signed url based on filename
 */
router.post('/child/save-payment', [verifyAuthToken, verifyOrganizationRole], savePayment);

 //STUDENT
/**
 * Get signed url based on filename
 */
router.get('/student', [verifyAuthToken, verifyOrganizationRole], studentProfile);

/**
 * Get signed url based on filename
 */
router.get('/student/attendance', [verifyAuthToken, verifyOrganizationRole], attendance);

/**
 * Get signed url based on filename
 */
router.get('/cms/dashboard', [verifyAuthToken, verifyOrganizationRole], cmsDashboard);

/**
 * Get signed url based on filename
 */
router.get('/cms/teacher-dashboard', [verifyAuthToken, verifyOrganizationRole], cmsTeacherDashboard);

/**
 * Get signed url based on filename
 */
router.get('/cms/library', [verifyAuthToken, verifyOrganizationRole], teacherLibrary);

module.exports = router;