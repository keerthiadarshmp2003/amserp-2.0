const mongoose = require('mongoose');

const homeworkSchema = mongoose.Schema({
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
    academicYearId: {
        type: String,
        required: [true, "Academic ID is required"],
        index: true
    },
    title: {
        type: String,
        required: [true, "Title is required"],
        index: true
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    subjectId: {
        type: String,
        required: [true, "Subject Id is required"],
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: [true, "Subject is required"]
    },
    dueDate: {
        type: String,
        required: [true, "Due Date is required"]
    },
    classId: {
        type: String
    },
    divisionId: {
        type: String
    },
    reference: {
        type: String,
        required: false
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    fileIds: {
        type: [String]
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

module.exports = mongoose.model('Homework', homeworkSchema);
