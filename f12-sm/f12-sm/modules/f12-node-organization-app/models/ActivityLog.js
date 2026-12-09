
const mongoose = require('mongoose');

const activityLogSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    reference: {
        type: String,
        required: [true, "Reference is required"]
    },
    referenceId: {
        type: String,
        required: [true, "Reference Id is required"]
    },
    action: {
        type: String,
        required: false
    },
    description: {
        type: Map,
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

module.exports = mongoose.model('ActivityLog', activityLogSchema);