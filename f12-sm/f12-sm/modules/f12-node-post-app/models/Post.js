
const mongoose = require('mongoose');

const PostSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    title: {
        type: String,
        required: [true, "Title is required"],
        index: true
    },
    description: {
        type: String,
        required: false
    },
    orgId: {
        type: String,
        required: false
    },
    shortDescription: {
        type: String,
        required: false
    },
    tags: {
        type: String,
        required: false
    },
    isPublished : {
        type: Boolean,
        required: false,
        default: false
    },
    publishedDate: {
        type: Date,
        required: false
    },
    coverId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File'
    },
    type: {
        type: String,
        required: false,
        enum: ['ADMIN', 'PLAYER']
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isEdited: {
        type: Boolean,
        required: false,
        default: false
    },
    createdDate: {
        type: Date,
        required: true,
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

module.exports = mongoose.model('Post', PostSchema);