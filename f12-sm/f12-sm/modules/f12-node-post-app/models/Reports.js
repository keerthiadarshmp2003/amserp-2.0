
const mongoose = require('mongoose');

const reportsSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    referenceId : {
        type: String,
        required: false
    },
    reference: {
        type: String,
        required: false
    },
    data: {
        type: [Map],
        required: false,
        index: true
    },
    status: {
        type: String,
        required: false,
        enum: ['ACTIVE', 'CLOSED'],
        default: 'ACTIVE'
    },
    createdDate: {
        type: Date,
        required: true,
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

module.exports = mongoose.model('Reports', reportsSchema);