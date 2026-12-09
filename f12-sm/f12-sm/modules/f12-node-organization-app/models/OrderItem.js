
const mongoose = require('mongoose');

const orderItemSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    type: {
        type: String,
        required: [true, "Type is required"]
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: [true, "Order is required"]
    },
    referenceId: {
        type: String,
        required: [true, "Reference is required"]
    },
    reference: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BillUserLink',
        required: false
    },
    status: {
        type: String,
        required: false,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED']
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

module.exports = mongoose.model('OrderItem', orderItemSchema);