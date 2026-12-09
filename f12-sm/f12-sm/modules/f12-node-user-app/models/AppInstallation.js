
const mongoose = require('mongoose');

const appInstallationSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    connectedDate: {
        type: Date,
        required: false
    },
    deviceArn: {
        type: String,
        required: false
    },
    os: {
        type: String,
        required: false
    },
    deviceName: {
        type: String,
        required: false
    },
    fcmToken: {
        type: String,
        required: false
    },
    currentToken: {
        type: String,
        required: false,
        index: true
    },
    post: {
        type: Boolean,
        required: false,
        default: false
    },
    connection: {
        type: Boolean,
        required: false,
        default: false
    },
    project: {
        type: Boolean,
        required: false,
        default: false
    },
    event: {
        type: Boolean,
        required: false,
        default: false
    },
    alert: {
        type: Boolean,
        required: false,
        default: false
    },
    fee_paid: {
        type: Boolean,
        required: false,
        default: false
    },
    chat: {
        type: Boolean,
        required: false,
        default: false
    },
    createdDate: {
        type: Date,
        required: false,
        default: new Date()
    },
    createdBy: {
        type: String,
        required: false
    },
    lastUpdatedDate: {
        type: Date,
        required: false
    },
    lastUpdatedBy: {
        type: String,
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

module.exports = mongoose.model('AppInstallation', appInstallationSchema);