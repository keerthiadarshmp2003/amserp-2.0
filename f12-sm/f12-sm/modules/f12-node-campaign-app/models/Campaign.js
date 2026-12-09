const mongoose = require('mongoose');
const moment = require("moment-timezone");

const campaignSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
    },
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
    },
    topic: {
        type: String,
        required: [true, "Topic is required"],
        index: true
    },
    type: {
        type: String
    },
    content: {
        type: String
    },
    scheduledDate: {
        type: String
    },
    time: {
        type: String
    },
    description: {
        type: String
    },
    item: {
        type: [JSON]
    },
    totalCount: {
        type: Number
    },
    sentCount: {
        type: Number
    },
    status: {
        type: String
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

module.exports = mongoose.model('Campaign', campaignSchema);
