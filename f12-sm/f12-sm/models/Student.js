
const mongoose = require('mongoose');

const StudentSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    orgId: {
        type: String,
        required: [true, "Association id is required"]
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    parentId: {
        type: String,
        required: false
    },
    class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: [true, "Class is required"]
    },
    classId: {
        type: String,
        required: false
    },
    division: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Division'
    },
    divisionId: {
        type: String,
        required: false
    },
    academicYear: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Academics'
    },
    academicYearId: {
        type: String,
        required: false
    },
    studentClassLink: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'StudentClassLink'
    },
    studentClassLinkId: {
        type: String,
        required: false
    },
    uniqueId: {
        type: String,
        required: [true, "uniqueId is required"]
    },
    regNo:{
        type: String,
        required: false
    },
    joiningDate:{
        type: Date,
        required: false
    },
    course:{
        type: String
    },
    batch:{
        type: String
    },
    firstName:{
        type: String,
        required: [true, "firstName is required"]
    },
    middleName:{
        type: String
    },
    lastName:{
        type: String
    },
    dob: {
        type: String,
        required: [true, "dob is required"]
    },
    gender: {
        type: String
    },
    blood: {
        type: String
    },
    birthPlace: {
        type: String,
        required: false
    },
    nationality: {
        type: String,
        required: false
    },
    rollNo: {
        type: String
    },
    motherTongue: {
        type: String,
        required: false
    },
    feeWaiverCategory: {
        type: String
    },
    feeWaiverCategoryVal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FeeWaiverCategory'
    },
    religion: {
        type: String,
        required: false
    },
    religionVal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Religion'
    },
    caste: {
        type: String,
        required: false
    },
    casteVal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Caste'
    },
    house: {
        type: String
    },
    houseVal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'House'
    },
    category: {
        type: String,
        required: false
    },
    categoryVal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    },
    aadhar: {
        type: String,
        required: [true, "aadhar is required"]
    },
    presentAddress: {
        type: String
    },
    permanentAddress: {
        type: String
    },
    city: {
        type: String
    },
    pin: {
        type: String
    },
    country: {
        type: String
    },
    state: {
        type: String
    },
    phone: {
        type: String
    },
    mobile: {
        type: String
    },
    email: {
        type: String
    },
    guardianName: {
        type: String,
        required: false
    },
    guardianPhone: {
        type: String,
        required: false
    },
    fatherName: {
        type: String
    },
    fatherMobile: {
        type: String
    },
    fatherJob: {
        type: String,
        required: false
    },
    motherName: {
        type: String
    },
    motherMobile: {
        type: String
    },
    motherJob: {
        type: String,
        required: false
    },
    complexion: {
        type: String,
        required: false
    },
    weight: {
        type: String,
        required: false
    },
    height: {
        type: String,
        required: false
    },
    identificationMark: {
        type: String,
        required: false
    },
    clinicalHistory: {
        type: String,
        required: false
    },
    allergicHistory: {
        type: String,
        required: false
    },
    emerContactName: {
        type: String,
        required: false
    },
    emerContactNumber: {
        type: String,
        required: false
    },
    prevSchoolName: {
        type: String,
        required: false
    },
    prevSchoolAddress: {
        type: String,
        required: false
    },
    relation: {
        type: String,
        required: false
    },
    qualification: {
        type: String,
        required: false
    },
    isSameAddress: {
        type: Boolean,
        default: false
    },
    isPersonalCompleted: {
        type: Boolean,
        default: false
    },
    isContactCompleted: {
        type: Boolean,
        default: false
    },
    isGuardianCompleted: {
        type: Boolean,
        default: false
    },
    isParentCompleted: {
        type: Boolean,
        default: false
    },
    isHealthCompleted: {
        type: Boolean,
        default: false
    },
    isCompleted: {
        type: Boolean,
        default: false
    },
    birthCertificate: {
        type: Boolean
    },
    markList: {
        type: Boolean
    },
    casteCertificate: {
        type: Boolean
    },
    transferCertificate: {
        type: Boolean
    },
    migrationCertificate: {
        type: Boolean
    },
    affidavit: {
        type: Boolean
    },
    dobDate: {
        type: String
    },
    isArchived: {
        type: Boolean,
        default: false
    },
    archiveNote: {
        type: String
    },
    isWithdraw: {
        type: Boolean,
        default: false
    },
    withdrawBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    withdrawDate: {
        type: Date
    },
    withdrawNote: {
        type: String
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
    isActive: {
        type: Boolean,
        required: false,
        default: true
    }
});

module.exports = mongoose.model('Student', StudentSchema);