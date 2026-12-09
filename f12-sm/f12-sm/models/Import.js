const mongoose = require('mongoose');

const importSchema = mongoose.Schema({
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
    academicId: {
        type: String,
        required: false,
        index: true
    },
    academic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Academics'
    },
    reference: {
        type: String,
        required: [true, "Reference is required"],
        index: true
    },
    title: {
        type: String,
        required: false
    },
    item: {
        type: [JSON],
        required: false
    },
    itemCount: {
        type: Number,
        required: false
    },
    importedCount: {
        type: Number,
        required: false
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    status: {
        type: String//IMPORTING, COMPLETED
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

module.exports = mongoose.model('Import', importSchema);
