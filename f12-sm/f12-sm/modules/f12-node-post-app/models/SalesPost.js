
const mongoose = require('mongoose');

const salesPostSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    title: {
        type: String,
        required: false
    },
    description: {
        type: String,
        required: false
    },
    price: {
        type: Number,
        required: ['true', 'Price is required']
    },
    gender: {
        type: Number,
        required: false
    },
    district: {
        type: String,
        required: false
    },
    address1: {
        type: String,
        required: false
    },
    address2: {
        type: String,
        required: false
    },
    city: {
        type: String,
        required: false
    },
    state: {
        type: String,
        required: false
    },
    country: {
        type: String,
        required: false
    },
    phoneNumber: {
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
    isExpired : {
        type: Boolean,
        required: false,
        default: false
    },
    isSoldOut : {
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
    viewCount: {
        type: Number,
        required: false,
        default : 0
    },
    likeCount: {
        type: Number,
        required: false,
        default : 0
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

module.exports = mongoose.model('SalesPost', salesPostSchema);