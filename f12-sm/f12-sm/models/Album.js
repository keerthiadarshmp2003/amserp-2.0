const mongoose = require('mongoose');

const albumSchema = mongoose.Schema({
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
    classId: {
        type: String
    },
    divisionId: {
        type: [String]
    },
    studentIds: {
        type: String
    },
    reference: {
        type: String,
        required: false
    },
    title: {
        type: String,
        required: [true, "Title is required"],
        index: true
    },
    like: {
        type: [JSON],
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
    likeCount: {
        type: Number,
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

module.exports = mongoose.model('Album', albumSchema);
