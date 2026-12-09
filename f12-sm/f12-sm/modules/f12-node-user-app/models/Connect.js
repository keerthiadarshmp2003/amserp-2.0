
const mongoose = require('mongoose');

const connectSchema = mongoose.Schema({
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
    name: {
        type: String,
        required: false
    },
    status: {
        type: String,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED']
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

module.exports = mongoose.model('Connect', connectSchema);