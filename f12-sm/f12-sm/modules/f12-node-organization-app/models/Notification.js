
const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    referenceId: {
        type: String,
        required: [true, "Reference id is required"]
    },
    scheduledDate: {
        type: Date,
        required: false
    },
    tournament: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament',
        required: false
    },
    reference: {
        type: String,
        required: false
    },
    toId: {
        type: String,
        required: [true, "To Id is required"]
    },
    competitionId: {
        type: String,
        required: false
    },
    title: {
        type: String,
        required: [true, "Title is required"]
    },
    description: {
        type: String,
        required: false
    },
    type: {
        type: String,
        required: false,
        default: null
    },
    status: {
        type: String,
        required: false,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
        default: 'ACTIVE'
    },
    createdDate: {
        type: Date,
        required: false,
        default: new Date()
    },
    createdTimestamp: {
        type: String,
        required: false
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
    },
    removedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    removedTime: {
        type: Date,
        required: false
    }
});

module.exports = mongoose.model('Notification', notificationSchema);