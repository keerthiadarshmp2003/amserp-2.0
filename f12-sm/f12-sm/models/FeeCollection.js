const mongoose = require('mongoose');

const feeCollectionSchema = mongoose.Schema({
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
    subFeeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    subFeeCategoryId: {
        type: String,
        required: [true, "Sub Fee Category ID is required"],
        index: true
    },
    feeCategoryId: {
        type: String
    },
    feeWaiverCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeWaiverCategory'
    },
    feeWaiverCategoryId: {
        type: String
    },
    feeAllocation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeAllocation'
    },
    feeTerm: {
      type: [JSON],
    },
    amount: {
        type: String
    },
    discount: {
        type: String
    },
    receipt: {
        type: String
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    },
    studentId: {
        type: String
    },
    classId: {
        type: String
    },
    divisionId: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    isCompleted: {
        type: Boolean,
        required: false,
        default: false
    },
    isQuick: {
        type: Boolean,
        required: false,
        default: false
    },
    parentId: {
        type: String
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

feeCollectionSchema.pre('save', function(next) {
    this.discount = Math.round(this.discount);
    this.amount = Math.round(this.amount);
    next();
});

feeCollectionSchema.pre(["updateOne", "findByIdAndUpdate", "findOneAndUpdate"], async function (next) {
    this.discount = Math.round(this.discount);
    this.amount = Math.round(this.amount);
    next();
});

module.exports = mongoose.model('FeeCollection', feeCollectionSchema);
