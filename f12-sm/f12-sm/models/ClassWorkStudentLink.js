const mongoose = require('mongoose');

const classworkStudentLinkSchema = mongoose.Schema({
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
    studentId: {
        type: String,
        required: [true, "Student Id is required"],
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Subject is required"]
    },
    classworkId: {
        type: String,
        required: [true, "Classwork Id is required"],
    },
    classwork: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Classwork',
        required: [true, "Classwork is required"]
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User is required"]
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

module.exports = mongoose.model('ClassWorkStudentLink', classworkStudentLinkSchema);
