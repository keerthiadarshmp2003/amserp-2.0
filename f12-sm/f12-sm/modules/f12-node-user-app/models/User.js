const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    name: {
        type: String,
        required: false
    },
    uniqueId: {
        type: String,
        required: false
    },
    meta: {
        type: String,
        required: false
    },
    phoneNumber: {
        type: String,
        required: false,
        index: true
    },
    mobile: {
        type: String,
        required: false,
        index: true
    },
    password: {
        type: String,
        required: false
    },
    isWhatsapp: {
        type: Boolean,
        required: false,
        default: true
    },
    timeZone: {
        type: String,
        required: false
    },
    uId: {
        type: String,
        required: false
    },
    type: {
        type: String,
        required: false,
        enum: ['MOBILE', 'GOOGLE', 'FACEBOOK']
    },
    roles: {
        type: [String],
        uppercase: true,
        required: false,
        default: ['GUEST']  // supported roles: 'GUEST', 'STUDENT', 'TEACHER', 'ADMIN', 'STAFF', 'PARENT'
    },

    appInstallations: {
        type: [Map],
        required: false,
        default: []
    },
    isLoggedIn: {
        type: Boolean,
        required: false,
        default: false
    },
    terms: {
        type: Boolean,
        required: false,
        default: false
    },
    modifiedDate: {
        type: Date,
        default: Date.now,
        required: false
    },
    isActive: {
        type: Boolean,
        required: false,
        default: true
    },
    firstName: {
        type: String,
        required: [true, 'First Name is required']
    },
    lastName: {
        type: String
    },
    education: {
        type: String,
        required: false
    },
    occupation: {
        type: String,
        required: false
    },
    income: {
        type: String,
        required: false
    },
    address: {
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
    country: {
        type: String,
        required: false
    },
    state: {
        type: String,
        required: false
    },
    email: {
        type: String,
        required: false,
        lowercase: true,
        trim: true,
        validate: {
            validator: function (v) {
                return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
            },
            message: 'Please fill a valid email address'
        }
    },
    currentToken: {
        type: String,
        required: false
    },
    hasNotifications: {
        type: Boolean,
        required: false,
        default: false
    },
    fileLimit: {
        type: String,
        required: false,
        enum: ['Package1'],
        default: 'Package1'
    },
    usedSize: {
        type: String,
        required: false
    },
    reason: {
        type: String,
        required: false
    },
    job: {
        type: String,
        required: false
    },
    salary: {
        type: String,
        required: false
    },
    deleteRequestDate: {
        type: Date,
        required: false
    },
    deleteRequestUser: {
        type: String,
        required: false
    },
    blocked: {
        type: String,
        required: false
    },
    isPasswordUpdated: {
        type: Boolean,
        required: false
    },
    otpCount: {
        type: Number,
        required: false
    },
    otpTime: {
        type: Date,
        required: false
    },
    forgotOtpCount: {
        type: Number,
        required: false,
        default : 0
    },
    forgotOtpTime: {
        type: Date,
        required: false
    },
    resetOtpCount: {
        type: Number,
        required: false
    },
    resetOtpTime: {
        type: Date,
        required: false
    },
    resendOtpCount: {
        type: Number,
        required: false
    },
    resendOtpTime: {
        type: Date,
        required: false
    },
    changeEmailOtpCount: {
        type: Number,
        required: false,
        default: 0
    },
    changeEmailOtpTime: {
        type: Date,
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
    }
});

module.exports = mongoose.model('User', userSchema);
