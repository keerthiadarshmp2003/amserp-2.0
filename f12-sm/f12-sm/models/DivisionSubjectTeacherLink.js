
const mongoose = require('mongoose');

const DivisionSubjectTeacherLinkSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
        required: [true, "Association id is required"]
    },
    academicId: {
        type: String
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
        ref: 'Division',
        required: [true, "Division is required"]
    },
    divisionId: {
        type: String,
        required: false
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "Teacher is required"]
    },
    teacherId: {
        type: String,
        required: false
    },
    subjectId: {
        type: String,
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
    },
    isActive: {
        type: Boolean,
        required: false
    },
    isMain: {
        type: Boolean,
        required: false,
        default: false
    }
});

module.exports = mongoose.model('DivisionSubjectTeacherLink', DivisionSubjectTeacherLinkSchema);