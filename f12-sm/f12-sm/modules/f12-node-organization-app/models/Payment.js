
const mongoose = require('mongoose');

const paymentSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    reference: {
        type: String,
        required: false
    },
    referenceId: {
        type: String,
        required: false
    },
    orgId: {
        type: String,
        required: [true, "Organization is required"]
    },
    academicId: {
        type: String
    },
    linkedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
        default: null
    },
    linkedStudent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: false,
        default: null
    },
    feeDateId: {
        type: String
    },
    feeDate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeDate',
        default: null
    },
    subFeeCategoryId: {
        type: String
    },
    feeCategoryId: {
        type: String
    },
    subFeeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory',
        default: null
    },
    type: {
        type: String,
        required: false
    },
    paymentType: {
        type: String,
        required: false
    },
    head: {
        type: String,
        required: false
    },
    note: {
        type: String,
        required: false
    },
    amount: {
        type: String,
        required: false
    },
    balance: {
        type: String,
        required: false
    },
    title: {
        type: String,
        required: false
    },
    description: {
        type: String,
        required: false
    },
    billId: {
        type: String,
        required: false
    },
    paymentDate: {
        type: Date,
        required: false
    },
    receiptNumber: {
        type: String,
        required: false
    },
    chequeNumber: {
        type: String,
        required: false
    },
    chequeDate: {
        type: String,
        required: false
    },
    bankName: {
        type: String,
        required: false
    },
    bankReferenceId: {
        type: String,
        required: false
    },
    responseData: {
        type: JSON,
        required: false
    },
    paymentData: {
        type: JSON,
        required: false
    },
    remark: {
        type: String
    },
    fine: {
        type: String
    },
    discount: {
        type: String
    },
    isCancelled: {
        type: Boolean,
        default: false
    },
    cancelledBy: {
        type: String,
        required: false
    },
    cancelledDate: {
        type: Date,
        required: false
    },
    createdDate: {
        type: Date,
        required: false,
        default: new Date()
    },
    createdBy: {
        type: String,
        required: false
    },
    lastUpdatedDate: {
        type: Date,
        required: false
    },
    lastUpdatedBy: {
        type: String,
        required: false
    },
    deletedDate: {
        type: Date,
        required: false
    },
    deletedBy: {
        type: String,
        required: false
    }
});

module.exports = mongoose.model('Payment', paymentSchema);