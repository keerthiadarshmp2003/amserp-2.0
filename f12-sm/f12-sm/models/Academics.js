const mongoose = require('mongoose');

const academicsSchema = mongoose.Schema({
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
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    startDate: {
        type: Date,
        required: [true, "Start Date is required"],
    },
    endDate: {
        type: Date,
        required: [true, "End Date is required"],
    },
    startYear: {
        type: String
    },
    endYear: {
        type: String
    },
    startMonth: {
        type: String
    },
    endMonth: {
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

module.exports = mongoose.model('Academics', academicsSchema);
