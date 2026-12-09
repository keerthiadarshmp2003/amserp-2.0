const mongoose = require('mongoose');

const feeDateSchema = mongoose.Schema({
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
        required: [true, "Fee Category ID is required"],
        index: true
    },
    startDate: {
        type: String
    },
    dueDate: {
        type: String
    },
    endDate: {
        type: String
    },
    amount: {
        type: String,
        required: false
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

module.exports = mongoose.model('FeeDate', feeDateSchema);
