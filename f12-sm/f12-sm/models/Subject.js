const mongoose = require('mongoose');

const subjectSchema = mongoose.Schema({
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
    code: {
        type: String,
        required: false
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    description: {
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

module.exports = mongoose.model('Subject', subjectSchema);
