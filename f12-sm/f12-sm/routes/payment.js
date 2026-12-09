const express = require('express');
const { addFeeCategory, getFeeCategory, viewFeeCategory, editFeeCategory, deleteFeeCategory,
    viewSubFeeCategory, deleteSubFeeCategory, addFine, fineList, deleteFine } = require('../cms/controller/feeCategory');
const { allocateFee, feeForList, feeAllocations, viewFeeAllocation, deleteFeeAllocation,
    studentsForQuickPayment, allocationReport, quickPaymentReport
} = require('../cms/controller/fee');
const { feeCollection, savePayment, paymentList, generateReport, deleteReceipt, getReceiptNumber,
    deletedReceiptReport, saveQuickPayment, addPayment } = require('../cms/controller/feeCollection');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole} = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyOrganizationRole(req, res, next));

/**
 * Add new item
 */
router.post('/fee-category', addFeeCategory);

/**
 * Get list
 */
router.get('/fee-category/list', getFeeCategory);

/**
 * Edit Fee Category
 */
router.patch('/fee-category/:id', editFeeCategory);

/**
 * View
 */
router.get('/view/fee-category/:id', viewFeeCategory);

/**
 * Delete
 */
router.delete('/delete-fee-category/:id', deleteFeeCategory);

/**
 * View Sub Fee Category
 */
router.get('/sub-fee-category/view/:id', viewSubFeeCategory);

/**
 * Delete Sub Fee Category
 */
router.delete('/delete-sub-fee-category/:id', deleteSubFeeCategory);

/**
 * Add Sub Fee Category Fine
 */
router.post('/fee-category/add-fine', addFine);

/**
 * List Sub Fee Category Fine
 */
router.get('/fee-category/fine/list', fineList);

/**
 * Delete Sub Fee Category Fine
 */
router.delete('/fee-category/fine/delete/:id', deleteFine);


//FEE ALLOCATION
/**
 * Fee Allocation
 */
router.get('/fee-for/list', feeForList);

/**
 * Fee Allocation
 */
router.post('/allocate-fee', allocateFee);

/**
 * Fee Allocation List
 */
router.get('/fee-allocation/list', feeAllocations);

/**
 * Fee Allocation View
 */
router.get('/fee-allocation/view/:id', viewFeeAllocation);

/**
 * Fee Allocation Report
 */
router.get('/fee-allocation/report', allocationReport);

/**
 * Fee Allocation Delete
 */
router.delete('/fee-allocation/:id', deleteFeeAllocation);

/**
 * Students list for quick payment
 */
router.get('/students/fee', studentsForQuickPayment);

/**
 * Quick payment report
 */
router.get('/students/quick-payment/report', quickPaymentReport);


//FEE COLLECTION
/**
 * Fee Collection List
 */
router.get('/fee-collection/list', feeCollection);

/**
 * Save Payment
 */
router.post('/fee-collection-save', savePayment);

/**
 * Save Quick Payment
 */
router.post('/quick-payment/save', saveQuickPayment);

/**
 * Online Payment
 */
router.post('/add-payment', addPayment);

/**
 * Get Receipt Number
 */
router.get('/fee-collection/receipt', getReceiptNumber);

/**
 * Payment List
 */
router.get('/paid/list', paymentList);

/**
 * Generate Report
 */
router.get('/generate/report', generateReport);

/**
 * Generate Report
 */
router.patch('/delete/receipt/:id/:sid', deleteReceipt);

/**
 * Deleted Receipts report
 */
router.get('/deleted-receipts/report', deletedReceiptReport);

module.exports = router;
