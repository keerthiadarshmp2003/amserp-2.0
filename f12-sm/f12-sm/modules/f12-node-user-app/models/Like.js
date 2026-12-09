
const mongoose = require('mongoose');

const likeSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    isLiked: {
        type: Boolean,
        required: false,
    },
    reference: {
        type: String,
        required: [true, "Reference is required"],
    },
    referenceId: {
        type: String,
        required: [true, "Reference id is required"],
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

module.exports = mongoose.model('Like', likeSchema);