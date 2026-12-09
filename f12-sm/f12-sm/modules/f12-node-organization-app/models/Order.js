
const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    tournamentId: {
        type: String,
        required: false
    },
    orderUniqueId: {
        type: String,
        required: [true, "Order Unique Id is required"]
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User is required"]
    },
    userId: {
        type: String,
        required: false
    },
    amount: {
        type: String,
        required: [true, "Amount is required"]
    },
    description: {
        type: String,
        required: [true, "Description is required"]
    },
    currency: {
        type: String,
        required: [true, "Currency is required"]
    },
    transactionId: {
        type: String,
        required: false
    },
    hash: {
        type: String,
        required: [true, "Hash is required"]
    },
    status: {
        type: String,
        required: false,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED']
    },
    paymentStatus: {
        type: String,
        required: false
    },
    responseCode: {
        type: Number,
        required: false
    },
    paymentData: {
        type: Map,
        required: false
    },
    responseData: {
        type: Map,
        required: false
    },
    createdDate: {
        type: Date,
        required: false,
        default: new Date()
    },
    paymentDatetime: {
        type: String,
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

module.exports = mongoose.model('Order', orderSchema);