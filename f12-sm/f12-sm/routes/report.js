const express = require('express');
const { individualStudentReport, batchWiseReport, courseWiseReport, dueReports, dueReportByCourse,
    dueReportBySchool, employeeReport, classWiseReport, feeWaiverReport, receiptWiseReport, cashierWiseReport, courseWisePaidReport,
    paymentModeWiseReport, collectiveReport, feePaidReport, categoryWiseReport, groupCategoryWiseReport, schoolFeeRegisterReport, dateWiseDueReport,
    schoolWiseDueReport, categoryWiseDueReport, subCategoryWiseDueReport, courseWiseDueReport, sendNotification } = require('../cms/controller/report');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

//NEED TO CHANGE AMOUNT
/**
 * Individual student payment report
 */
router.get('/individual-student', individualStudentReport);

//NOT USING
/**
 * Batch wise student payment report
 */
router.get('/batch-wise', batchWiseReport);

//NOT USING
/**
 * Course wise student payment report
 */
router.get('/course-wise', courseWiseReport);

/**
 * Course wise paid report
 */
router.get('/course-wise-paid', courseWisePaidReport);

/**
 * Course wise student payment report
 */
router.get('/course-wise/due', dueReportByCourse);

//NOT
/**
 * School wise student payment report
 */
router.get('/school-wise/due', dueReportBySchool);

/**
 * Employee Report
 */
router.get('/employee', employeeReport);

/**
 * Class wise Report
 */
router.get('/class-wise', classWiseReport);

/**
 * Fee waiver category Report
 */
router.get('/fee-waiver', feeWaiverReport);

/**
 * Receipt wise Report
 */
router.get('/receipt', receiptWiseReport);

/**
 * Cashier wise Report
 */
router.get('/cashier', cashierWiseReport);

/**
 * Payment Mode wise Report
 */
router.get('/payment-mode', paymentModeWiseReport);

/**
 * Fee paid date wise report
 */
router.get('/fee-paid', feePaidReport);

/**
 * Collective report
 */
router.get('/collective', collectiveReport);

/**
 * Category wise report
 */
router.get('/category', categoryWiseReport);

/**
 * Group category wise report
 */
router.get('/group-category', groupCategoryWiseReport);

/**
 * school fee register report
 */
router.get('/school-fee-register', schoolFeeRegisterReport);

/**
 * Date wise due report
 */
router.get('/date-wise-due', dateWiseDueReport);

/**
 * School wise due report
 */
router.get('/school-wise-due', schoolWiseDueReport);

/**
 * category wise due report
 */
router.get('/category-wise-due', categoryWiseDueReport);

/**
 * sub category wise due report
 */
router.get('/sub-category-wise-due', subCategoryWiseDueReport);

/**
 * course wise due report
 */
router.get('/course-wise-due', courseWiseDueReport);

/**
 * Send whatsapp message
 */
router.post('/send-notification', sendNotification);


module.exports = router;
