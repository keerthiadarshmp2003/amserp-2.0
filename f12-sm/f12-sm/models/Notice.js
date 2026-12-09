const mongoose = require('mongoose');
const moment = require("moment-timezone");

const noticeSchema = mongoose.Schema({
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
    message: {
        type: String,
        required: [true, "Message is required"],
        index: true
    },
    priority: {
        type: String,
        required: false
    },
    classId: {
        type: [String]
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
    isPublic: {
        type: Boolean,
        required: false,
        default: false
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
    createdBy: {
        type: String
    },
    createdDate: {
        type: Date,
        default: moment(new Date()).tz(process.env.TZ).format('YYYY-MM-DD HH:mm:ss'),
        required: false
    },
    lastUpdatedDate: {
        type: Date,
        default: moment(new Date()).tz(process.env.TZ).format('YYYY-MM-DD HH:mm:ss')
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

module.exports = mongoose.model('Notice', noticeSchema);
