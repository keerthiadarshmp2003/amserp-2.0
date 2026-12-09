
const mongoose = require('mongoose');

const commentSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    reference: {
        type: String,
        required: [true, "Reference is required"],
    },
    referenceId: {
        type: String,
        required: [true, "Reference id is required"],
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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

module.exports = mongoose.model('Comment', commentSchema);