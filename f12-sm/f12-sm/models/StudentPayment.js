const mongoose = require('mongoose');

const studentPaymentSchema = mongoose.Schema({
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
    studentId: {
        type: String,
        required: [true, "Division ID is required"],
        index: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    },
    feeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    feeCategoryId: {
        type: String,
        required: [true, "Fee Category ID is required"],
        index: true
    },
    amount: {
        type: String,
        required: false
    },
    type: {
        type: String,
        required: false
    },
    feeDate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeDate'
    },
    feeDateId: {
        type: String,
        required: [true, "Fee Date ID is required"],
        index: true
    },
    fine: {
        type: String
    },
    discount: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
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

module.exports = mongoose.model('StudentPayment', studentPaymentSchema);
