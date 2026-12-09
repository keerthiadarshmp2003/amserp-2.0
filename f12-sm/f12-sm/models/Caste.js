const mongoose = require('mongoose');
const moment = require("moment-timezone");

const casteSchema = mongoose.Schema({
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
    religionId: {
        type: String
    },
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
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

module.exports = mongoose.model('Caste', casteSchema);
