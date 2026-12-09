
const mongoose = require('mongoose');

const StudentBirthdayLinkSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
        required: [true, "Association id is required"]
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Class is required"]
    },
    studentId: {
        type: String,
        required: false
    },
    academic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Academics'
    },
    academicId: {
        type: String,
        required: false
    },
    like: {
        type: [JSON]
    },
    gift: {
        type: [JSON]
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

module.exports = mongoose.model('StudentBirthdayLink', StudentBirthdayLinkSchema);