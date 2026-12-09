
const mongoose = require('mongoose');

const organizationSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    name: {
        type: String,
        required: [true, "Name is required"]
    },
    description: {
        type: String
    },
    regNo: {
        type: String,
        required: [true, "regNo is required"]
    },
    regDate: {
        type: String
    },
    address: {
        type: String,
        required: false
    },
    email: {
        type: String,
        required: false
    },
    phone: {
        type: String,
        required: false
    },
    code: {
        type: String,
        required: false
    },
    shortCode: {
        type: String,
        required: false
    },
    reference: {
        type: String,
        required: false
    },
    street: {
        type: String,
        required: false
    },
    country: {
        type: String,
        required: false
    },
    state: {
        type: String,
        required: false
    },
    city: {
        type: String,
        required: false
    },
    pin: {
        type: String,
        required: false
    },
    facebook: {
        type: String,
        required: false
    },
    twitter: {
        type: String,
        required: false
    },
    youtube: {
        type: String,
        required: false
    },
    instagram: {
        type: String,
        required: false
    },
    website: {
        type: String,
        required: false
    },
    memberCount: {
        type: Number,
        required: false,
        default: 0
    },
    receiptCount: {
        type: Number,
        required: false,
        default: 0
    },
    settings: {
        type: [JSON]
    },
    config: {
        type: [JSON]
    },
    studentCount: {
        type: Number,
        default: 0
    },
    hideInUserApp: {
        type: Boolean,
        required: false,
        default: false
    },
    timezone: {
        type: String,
        required: false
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
    },
    status: {
        type: String,
        required: false,
        enum: ['ACTIVE', 'INACTIVE']
    },
    module: {
        type: [JSON],
        required: false
    }
});

module.exports = mongoose.model('Organization', organizationSchema);