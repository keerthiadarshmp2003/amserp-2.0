const mongoose = require('mongoose');

const feeAllocationSchema = mongoose.Schema({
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
    feeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    feeCategoryId: {
        type: String,
        required: [true, "Fee Category ID is required"],
        index: true
    },
    subFeeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    subFeeCategoryId: {
        type: String,
        required: [true, "Sub Fee Category ID is required"],
        index: true
    },
    amount: {
        type: String
    },
    feeFor: {
        type: String
    },
    feeForVal: {
        type: String
    },
    classId: {
        type: String
    },
    class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class'
    },
    division: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Division'
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    },
    divisionId: {
        type: String
    },
    studentId: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    isPaid: {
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

module.exports = mongoose.model('FeeAllocation', feeAllocationSchema);
