
const mongoose = require('mongoose');

const postSettingsSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    count: {
        type: Number,
        required: false
    },
    price: {
        type: String,
        required: false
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

module.exports = mongoose.model('PostSettings', postSettingsSchema);