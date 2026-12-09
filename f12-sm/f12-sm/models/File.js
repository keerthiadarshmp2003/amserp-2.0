const mongoose = require('mongoose');
const moment = require("moment-timezone");

const fileSchema = mongoose.Schema({
    id: {
        type: String,
        required: [true, "ID is required"],
        index: true
    },
    userId: {
        type: String,
        required: [true, "User ID is required"],
        index: true
    },
    groupId: {
        type: String
    },
    referenceId: {
        type: String,
        required: [true, "Reference ID is required"],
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
    info: {
        type: Map,
        required: false,
        index: true
    },
    like: {
        type: [JSON],
        required: false
    },
    likeCount: {
        type: Number,
        default: 0
    },
    imageType: {
        type: String,
        required: false,
        enum: ['PRIVATE_IMAGE', 'PUBLIC_IMAGE', 'PROFILE_IMAGE', 'ORGANIZATION_IMAGE', 'STUDENT_IMAGE',
        'STUDENT_MARK_DOC', 'STUDENT_BIRTH_CERTIFICATE', 'STUDENT_TRANSFER_CERTIFICATE', 'STUDENT_CASTE_CERTIFICATE',
        'STUDENT_MIGRATION_CERTIFICATE', 'STUDENT_AFFIDAVIT_CERTIFICATE', 'BIRTHDAY_POSTER', 'HOMEWORK_DOC',
        'CLASSWORK_DOC', 'STUDY_MATERIAL_DOC', 'ALBUM_DOC', 'TIMETABLE_DOC', 'SYLLABUS_DOC', 'STUDENTS_IMPORT_DOC', 'WITHDRAW_DOC', 'EMPLOYEE_IMAGE'],
        default: 'PUBLIC_IMAGE'
    },
    createdDate: {
        type: Date,
        default: moment(new Date()).tz(process.env.TZ).format('YYYY-MM-DD HH:mm:ss'),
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

module.exports = mongoose.model('File', fileSchema);
