const mongoose = require('mongoose');

const classSchema = mongoose.Schema({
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
    academic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Academics'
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
    attendanceType: {
        type: String,
        required: false
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    minAttendance: {
        type: String,
        required: [true, "Minimum attendance is required"],
    },
    totalWorkingDays: {
        type: String,
        required: [true, "Total Working Days is required"],
    },
    syllabus: {
        type: String,
        required: [true, "Syllabus is required"],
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

module.exports = mongoose.model('Class', classSchema);
