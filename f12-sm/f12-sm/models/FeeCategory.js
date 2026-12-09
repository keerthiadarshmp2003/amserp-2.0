const mongoose = require('mongoose');

const feeCategorySchema = mongoose.Schema({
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
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
    },
    receiptNoPrefix: {
        type: String,
        required: false
    },
    parentId: {
        type: String,
        required: false
    },
    feeCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeCategory'
    },
    description: {
        type: String,
        required: false
    },
    amount: {
        type: String,
        required: false
    },
    feeType: {
        type: String,
        required: false
    },
    totalAmount: {
        type: String,
        required: false
    },
    dueDates: {
        type: [String],
        required: false
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    type: {
        type: String,
        required: false
    },
    fineAmount: {
        type: String,
        required: false
    },
    fineType: {
        type: String,
        required: false
    },
    fineIncrementIn: {
        type: String,
        required: false
    },
    days: {
        type: Number,
        required: false
    },
    maxFineAmount: {
        type: String,
        required: false
    },
    isFineAdded: {
        type: Boolean,
        required: false,
        default: false
    },
    group: {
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

module.exports = mongoose.model('FeeCategory', feeCategorySchema);
