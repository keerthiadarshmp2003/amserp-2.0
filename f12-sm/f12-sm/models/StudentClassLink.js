
const mongoose = require('mongoose');

const StudentClassLinkSchema = mongoose.Schema({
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
    class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: [true, "Class is required"]
    },
    classId: {
        type: String,
        required: false
    },
    division: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Division'
    },
    divisionId: {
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
    likeCount: {
        type: Number,
        required: false,
        default: 0
    },
    giftCount: {
        type: Number,
        required: false,
        default: 0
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
    },
    isActive: {
        type: Boolean,
        required: false
    }
});

module.exports = mongoose.model('StudentClassLink', StudentClassLinkSchema);