const mongoose = require('mongoose');

const feeWaiverSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
        required: [true, "Org ID is required"],
        index: true
    },
    academicId: {
        type: String,
        required: [true, "Academic ID is required"],
        index: true
    },
    feeCategoryId: {
        type: String,
        required: false
    },
    feeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    subFeeCategoryId: {
        type: String,
        required: false
    },
    subFeeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    exemptionDeduction: {
        type: String,
        required: false
    },
    categoryGender: {
        type: String,
        required: false
    },
    category: {
        type: String,
        required: false
    },
    gender: {
        type: String,
        required: false
    },
    deductionType: {
        type: String,
        required: false
    },
    deductionAmount: {
        type: String,
        required: false
    },
    createdBy: {
        type: String
    },
    createdDate: {
        type: Date,
        default: new Date(),
        required: false
    },
    lastUpdatedDate: {
        type: Date,
        default: new Date(),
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

module.exports = mongoose.model('FeeWaiver', feeWaiverSchema);
