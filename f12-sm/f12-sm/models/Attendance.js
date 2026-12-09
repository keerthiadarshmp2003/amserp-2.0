const mongoose = require('mongoose');

const AttendanceSchema = mongoose.Schema({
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
    },
    classId: {
        type: String,
        required: [true, "Class ID is required"],
        index: true
    },
    divisionId: {
        type: String,
        required: [true, "Division ID is required"],
        index: true
    },
    item: {
      type: [JSON]
    },
    dateVal: {
        type: String
    },
    isActive: {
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

module.exports = mongoose.model('Attendance', AttendanceSchema);
