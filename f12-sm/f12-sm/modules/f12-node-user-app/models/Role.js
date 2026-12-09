const mongoose = require('mongoose');

const roleSchema = mongoose.Schema({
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
    name: {
        type: String,
        required: [true, "Name is required"],
        index: true
    },
    reference: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    permission: {
        type: [JSON]
    },
    createdBy: {
        type: String
    },
    createdDate: {
        type: Date,
        default: new Date(),
        required: false
    },
    lastUpdatedDate: {
        type: Date,
        default: new Date(),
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

module.exports = mongoose.model('Role', roleSchema);
