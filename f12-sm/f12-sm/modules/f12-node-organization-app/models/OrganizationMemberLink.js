
const mongoose = require('mongoose');

const OrganizationMemberLinkSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
        required: [true, "Association id is required"]
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User is required"]
    },
    uId: {
        type: String,
        required: false
    },
    role: {
        type: [String],
        required: [true, "Role is required"]
    },
    roleId: {
        type: [String]
    },
    region: {
        type: String,
        required: false
    },
    designation: {
        type: String,
        required: false
    },
    designationCode: {
        type: String,
        required: false
    },
    membershipNumber: {
        type: String,
        required: false
    },
    additionalMembership: {
        type: String,
        required: false
    },
    isRequested:{
        type: Boolean,
        required: false,
        default: false
    },
    requestProcessedBy:{
        type: JSON,
        required: false
    },
    requestStatus:{
        type: String,
        required: false,
        default: 'ACCEPTED'
    },
    dob: {
        type: String
    },
    gender: {
        type: String
    },
    blood: {
        type: String
    },
    nationality: {
        type: String
    },
    motherTongue: {
        type: String
    },
    aadhar: {
        type: String
    },
    branch: {
        type: String
    },
    dateOfJoining: {
        type: String
    },
    employeeId: {
        type: String
    },
    workMobile: {
        type: String
    },
    workEmail: {
        type: String
    },
    department: {
        type: String
    },
    jobPosition: {
        type: String
    },
    manager: {
        type: String
    },
    employmentStatus: {
        type: String
    },
    federalTax: {
        type: String
    },
    stateTax: {
        type: String
    },
    federalStatus: {
        type: String
    },
    stateStatus: {
        type: String
    },
    nextAppraisalDate: {
        type: String
    },
    bonus: {
        type: String
    },
    isActive: {
        type: Boolean,
        required: false,
        default: false
    },
    qualification: {
        type: [JSON]
    },
    experience: {
        type: [JSON]
    },
    skill: {
        type: [JSON]
    },
    createdDate: {
        type: Date,
        required: false,
        default: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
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
    dobVal: {
        type: JSON,
        required: false
    },
    anniversaryVal: {
        type: JSON,
        required: false,
    }
});

module.exports = mongoose.model('OrganizationMemberLink', OrganizationMemberLinkSchema);