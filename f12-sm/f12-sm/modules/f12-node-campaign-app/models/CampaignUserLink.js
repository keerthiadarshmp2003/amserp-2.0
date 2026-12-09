const mongoose = require('mongoose');
const moment = require("moment-timezone");

const campaignUserLinkSchema = mongoose.Schema({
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
    userId: {
        type: String
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    orgMemberLinkId: {
        type: String
    },
    orgMemberLink: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrganizationMemberLink'
    },
    campaignId: {
        type: String
    },
    campaign: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign'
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

module.exports = mongoose.model('CampaignUserLink', campaignUserLinkSchema);
