const mongoose = require('mongoose');

const divisionSchema = mongoose.Schema({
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
    classId: {
        type: String,
        required: [true, "Class ID is required"],
        index: true
    },
    class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class'
    },
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
    },
    maxNumberStudents: {
        type: Number,
        required: [true, "Max Number Of Students is required"],
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    teacherId: {
        type: String
    },
    startDate: {
        type: String
    },
    endDate: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    studentCount: {
        type: Number,
        required: false,
        default: 0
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

module.exports = mongoose.model('Division', divisionSchema);
