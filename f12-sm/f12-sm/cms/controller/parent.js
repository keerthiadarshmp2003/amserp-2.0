
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Student = require("../../models/Student");
const {getFileUrl, getSignedGetUrl, getAllFilesByReference} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const ClassWork = require("../../models/Classwork");
const ClassWorkStudentLink = require("../../models/ClassWorkStudentLink");
const HomeworkStudentLink = require("../../models/HomeworkStudentLink");
const StudyMaterial = require("../../models/StudyMaterial");
const Album = require("../../models/Album");
const Notice = require("../../models/Notice");
const Attendance = require("../../models/Attendance");
const File = require("../../models/File");
const Homework = require("../../models/Homework");
const logger = new Logger(process.env.LOG_LEVEL);

exports.childDiary = async (req, res) => {
    try {
        const studentId = req.query.si;

        const student = await Student.findOne({ id: studentId, deletedDate: null })
            .select('id firstName middleName lastName rollNo regNo dob')
            .populate('class', 'id name')
            .populate('division', 'id name')
            .exec();

        if (!student) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("StudentNotFound", "Student not found."));
        }

        const profileImage = await getFileUrl(student.id, 'STUDENT_IMAGE') ?? null;
        const name = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ');

        const result = {
            "pi": profileImage,
            "n": name,
            "rn": student.rollNo,
            "an": student.regNo,
            "si": student.id,
            "c": student.class.name,
            "ci": student.class.id,
            "d": student.division?.name,
            "di": student.division?.id,
            "dob": student.dob
        };

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (error) {
        logger.error(error);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalServerError", error.message));
    }
}

exports.classWorks = async (req, res) => {
    try {
        const { di: divisionId, si: studentId, l: limitParam, pn: pageNumber, s: searchStringParam, d: date } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            $or: [
                ...(divisionId ? [{ divisionId: { '$in': [divisionId] } }] : []),
                { studentId: { '$in': [studentId] } }
            ],
            deletedDate: null,
            ...(searchString ? { title: new RegExp(searchString, 'i') } : {}),
        };
        if (req.query.d) {
            query.createdDate = {
                $gte: new Date(`${req.query.d}T00:00:00.000Z`),
                    $lt: new Date(`${req.query.d}T23:59:59.999Z`)
            }
        }

        const fields = 'id isCompleted createdDate studentId';
        const order = { createdDate: 1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            ClassWorkStudentLink.find(query).select(fields).
            populate('classwork', 'id title description').
            populate('subject', 'name').
            populate('addedBy', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            ClassWorkStudentLink.countDocuments(query).exec()
        ]);
        const result = await Promise.all(list.map(async ({ studentId, id, classwork, subject, createdDate, addedBy, isCompleted }) => ({
            i: id,
            t: classwork?.get('title'),
            de: classwork?.get('description'),
            s: subject?.get('name'),
            ic: isCompleted,
            d: createdDate,
            td: {
                id: addedBy.get('id'),
                n: addedBy.get('firstName'),
                i: await getFileUrl(addedBy?.get('id'), 'PROFILE_IMAGE'),
            }
        })));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveClassWorks", exception.title));
    }
}

exports.viewClassWork = async (req, res) => {
    try {
        const fields = 'id title description reference isActive fileIds';
        let classworkStudent;

        [classworkStudent] = await Promise.all([
            ClassWorkStudentLink.findOne({ id: req.params.id, deletedDate: null })
                .select('id isCompleted classworkId')
                .populate('student', 'id firstName middleName lastName')
                .populate('addedBy', 'firstName lastName')
        ]);
        const classWorkId = classworkStudent.classworkId;
        const item = await ClassWork.findOne({ id: classWorkId, deletedDate: null }).select(fields).populate('subject', 'id name');

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        const files = await File.find({ imageType: 'CLASSWORK_DOC', id: {'$in' : item.fileIds}, deletedDate: null }).select('id info');
        const attachments = await Promise.all(files.map(async (file) => {
            const imageUrl = await getSignedGetUrl(`${file.info?.get('name')}`, file.id);
            return {
                i: file.id,
                fn: file.info?.get('name'),
                fu: imageUrl,
                ft: file.info?.get('contentType'),
            };
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            t: item.title,
            ia: item.isActive,
            d: item.description,
            ic: classworkStudent.isCompleted,
            su: item.subject.get('name'),
            si: item.subject.get('id'),
            r: item.reference,
            a: attachments
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.homeworks = async (req, res) => {
    try {
        const {di: divisionId, si: studentId, l: limitParam, pn: pageNumber, s: searchStringParam} = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            $or: [
                ...(divisionId ? [{ divisionId: { '$in': [divisionId] } }] : []),
                { studentId: { '$in': [studentId] } }
            ],
            deletedDate: null,
            ...(searchString ? { title: new RegExp(searchString, 'i') } : {})
        };
        if (req.query.d) {
            query.createdDate = {
                $gte: new Date(`${req.query.d}T00:00:00.000Z`),
                $lt: new Date(`${req.query.d}T23:59:59.999Z`)
            }
        }
        const fields = 'id isCompleted dueDate';
        const order = {createdDate: 1};

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            HomeworkStudentLink.find(query).select(fields).populate('homework', 'id title description').populate('subject', 'name').populate('addedBy', 'id firstName').sort(order).limit(limit).skip(skip).exec(),
            HomeworkStudentLink.countDocuments(query).exec()
        ]);
        const result = await Promise.all(list.map(async ({
                                                             id,
                                                             homework,
                                                             subject,
                                                             dueDate,
                                                             addedBy,
                                                             isCompleted
                                                         }) => ({
            i: id,
            t: homework?.get('title'),
            de: homework?.get('description'),
            s: subject?.get('name'),
            ic: isCompleted,
            d: dueDate,
            td: {
                id: addedBy.get('id'),
                n: addedBy.get('firstName'),
                i: await getFileUrl(addedBy?.get('id'), 'PROFILE_IMAGE'),
            }
        })));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {totalItems}));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveClassWorks", exception.title));
    }
}

exports.viewHomework = async (req, res) => {
    try {

        const fields = 'id title description reference dueDate isActive fileIds';
        let homeworkData;
        [homeworkData] = await Promise.all([
            HomeworkStudentLink.findOne({ id: req.params.id, deletedDate: null })
                .select('id isCompleted homeworkId')
                .populate('student', 'id firstName middleName lastName')
                .populate('addedBy', 'firstName lastName')
        ]);
        const item = await Homework.findOne({ id: homeworkData.homeworkId, deletedDate: null }).select(fields).populate('subject', 'id name');

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        const files = await File.find({ imageType: 'HOMEWORK_DOC', id: { '$in' : item.fileIds }, deletedDate: null }).select('id info');
        const attachments = await Promise.all(files.map(async (file) => {
            const imageUrl = await getSignedGetUrl(`${file.info?.get('name')}`, file.id);
            return {
                i: file.id,
                fn: file.info?.get('name'),
                fu: imageUrl,
                ft: file.info?.get('contentType'),
            };
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            t: item.title,
            d: item.description,
            ia: item.isActive,
            dd: item.dueDate,
            ic: homeworkData.isCompleted,
            su: item.subject.get('name'),
            si: item.subject.get('id'),
            r: item.reference,
            a: attachments
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.studyMaterials = async (req, res) => {
    try {

        const { si: studentId, s: subjectId, di: divisionId, l: limitParam, pn: pageNumber } = req.query;

        let subject = '';
        if (subjectId !== 'ALL') {
            subject = subjectId;
        }
        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            $or: [
                { divisionId: { '$in': [divisionId] } },
                { studentIds: { '$in': [studentId] } }
            ],
            deletedDate: null,
            ...(subject && { subjectId : subject })
        };
        const date = req.query.d;
        if (date) {
            const lastDayOfMonth = await getLastDayOfMonth(date);
            query.createdDate = {
                $gte: new Date(`${date}T00:00:00.000Z`),
                $lt: new Date(`${lastDayOfMonth}T23:59:59.999Z`)
            }
        }

        const fields = 'id title description createdDate';
        const order = { createdDate: 1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            StudyMaterial.find(query).select(fields).
            populate('subject', 'name').
            populate('teacher', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            StudyMaterial.countDocuments(query).exec()
        ]);
        const result = await Promise.all(list.map(async ({id, title, description, subject, createdDate, teacher}) => ({
            i: id,
            t: title,
            de: description,
            s: subject.get('name'),
            d: createdDate,
            td: {
                id: teacher?.get('id'),
                n: teacher?.get('firstName'),
                i: await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE'),
            }
        })));
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.gallery = async (req, res) => {
    try {

        const { si: studentId, di: divisionId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            $or: [
                { divisionId: { '$in': [divisionId] } },
                { studentIds: { '$in': [studentId] } }
            ],
            deletedDate: null,
            ...(searchString && { title: new RegExp(searchString, 'i') })
        };

        const date = req.query.d;
        if (date) {
            const lastDayOfMonth = await getLastDayOfMonth(date);
            query.createdDate = {
                $gte: new Date(`${date}T00:00:00.000Z`),
                $lt: new Date(`${lastDayOfMonth}T23:59:59.999Z`)
            }
        }

        const fields = 'id title description createdDate like isActive';
        const order = { createdDate: 1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Album.find(query).select(fields).
            populate('teacher', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            Album.countDocuments(query).exec()
        ]);


        const result = await Promise.all(list.map(async ({ id, title, createdDate, like, teacher, isActive }) => {
            let albumFilesRes = [];
            const albumFiles = await getAllFilesByReference(id, ['ALBUM_DOC'], 4);

            if (albumFiles) {
                for (let i = 0; i < albumFiles.length; i++) {
                    const item = albumFiles[i];
                    const fileData = await File.findOne({ id: item.id, deletedDate: null }).select('id info like likeCount');
                    const albumImageUrl = await getSignedGetUrl(item.info.name, item.id);
                    const isLiked = fileData?.like?.some(element => element.createdBy === req.user.id) ?? false;

                    albumFilesRes.push({
                        i: item.id,
                        fu: albumImageUrl,
                        il: isLiked,
                        fn: fileData.info?.get('name'),
                        ft: fileData.info?.get('contentType'),
                    });
                }
            }

            return {
                i: id,
                t: title,
                ia: isActive,
                d: createdDate,
                il: like?.some(element => element.createdBy === req.user.id) ?? false,
                td: {
                    id: teacher.get('id'),
                    n: teacher.get('firstName'),
                    i: await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE'),
                },
                a: albumFilesRes
            };
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveAlbum", exception.title));
    }
}

exports.notices = async (req, res) => {
    try {

        const { ci: classId, di: divisionId, si: studentId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            deletedDate: null,
            ...(searchString && { message: new RegExp(searchString, 'i') }),
            $or: [
                { divisionId: divisionId },
                { $and: [
                        { classId: classId },
                        { divisionId: "" }
                    ]},
                { isPublic: true }
            ]
        };
        const date = req.query.d;
        if (date) {
            const lastDayOfMonth = await getLastDayOfMonth(date);
            query.createdDate = {
                $gte: new Date(`${date}T00:00:00.000Z`),
                $lt: new Date(`${lastDayOfMonth}T23:59:59.999Z`)
            }
        }

        const fields = 'id message priority reference createdDate';
        const order = { createdDate: 1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Notice.find(query).select(fields).sort(order).limit(limit).skip(skip).exec(),
            Notice.countDocuments(query).exec()
        ]);

        const result = list.map(({ id, reference, message, priority, createdDate }) => ({
            i: id,
            t: reference,
            m: message,
            p: priority,
            d: createdDate
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveNotice", exception.message));
    }
};

exports.subjects = async (req, res) => {
    try {

        const studentId = req.query.si;
        const divisionId = req.query.di;

        const result = [
            {
                isStatic: true,
                i: '234567-65432-65432',
                n: 'Maths'
            },
            {
                isStatic: true,
                i: '23456-7654-87654',
                n: 'English'
            },
        ];
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.albumAction = async (req, res) => {
    try {

        const studentId = req.body.si;
        const albumId = req.body.ai;

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Album liked successfully",
            i: '23456-876543-8765432-6543'
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.studentProfile = async (req, res) => {
    try {

        const id = req.query.si;
        const type = req.query.t;
        let item = {};
        let fields = {};
        let result = {};

        if (type) {
            switch (type) {
                case 'main':
                    fields = 'id rollNo regNo firstName middleName lastName';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).populate('class', 'id name').populate('division', 'id name');
                    result = await getStudentResult(type, item);
                    break;
                case 'personal':
                    fields = 'id uniqueId regNo joiningDate rollNo dob gender ' +
                        'blood feeWaiverCategory house category';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).
                    populate('class', 'id name').
                    populate('division', 'id name').
                    populate('houseVal', 'id name').
                    populate('categoryVal', 'id name').
                    populate('feeWaiverCategoryVal', 'name');
                    result = await getStudentResult(type, item);
                    break;

                case 'contact':
                    fields = 'id country state city pin phone mobile email isSameAddress presentAddress permanentAddress';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'guardian':
                    fields = 'id relation';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).populate(
                        'parent', 'firstName lastName education occupation income country' +
                        ' state city phoneNumber' +
                        ' mobile email address');
                    result = await getStudentResult(type, item);
                    break;

                case 'parents':
                    fields = 'id fatherName fatherMobile fatherJob motherName motherMobile motherJob';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'health':
                    fields = 'id complexion weight height identificationMark clinicalHistory allergicHistory ' +
                        'emerContactName emerContactNumber';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'previous':
                    fields = 'id prevSchoolName prevSchoolAddress qualification';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;
            }
        }


      /*  if (type) {
            switch (type) {
                case 'main':
                    const activities = [
                        {
                        "m": "English chapter 3 study materials have bee uploaded.",
                        "t": "material",
                        "d": "2024-05-22T09:16:01.788+00:00"
                        },
                        {
                            "m": "Arts day festival images have been added to school gallery",
                            "t": "gallery",
                            "d": "2024-05-22T09:16:01.788+00:00"
                        }];
                    result = {
                        "isStatic": true, "n": "Mila", "pi": null, "rn": 12,
                        a: activities,
                        c: {"f": 5, "at": 6, "ac": 8}
                    }
                    break;
                case 'personal':
                    result = {
                        "isStatic": true,
                        "c": "1",
                        "d": "B",
                        "ci": "234-543-54321",
                        "di": "23456789-765432-654321",
                        "do": "2019-08-09",
                        "g": "Female",
                        "bg": "B+",
                        "fw": "General",
                        "hn": "Blue House",
                        "sc": "Student Category"
                    }
                    break;

                case 'contact':
                    result = {
                        isStatic: true,
                        e: 'ram@test.com',
                        p: '+91-2211223366',
                        a: 'VV Land, Varkala',
                        c: 'Attingal',
                        s: 'Kerala',
                        co: 'India'
                    }
                    break;

                case 'guardian':
                    result = {
                        isStatic: true,
                        n: 'Ned',
                        r: 'Father',
                        ed: 'Degree',
                        e: 'ned@gmail.com',
                        sa: '50000',
                        p: '+91-2211223366',
                        a: 'VV Land, Varkala',
                        c: 'Attingal',
                        s: 'Kerala',
                        co: 'India'
                    }
                    break;

                case 'health':
                    result = {
                        "isStatic": true,
                        "h": "107",
                        "w": "29",
                        "i": "Black mole on right hand",
                        "ch": "No medical history",
                        "ah": "Dust allergy"
                    }
                    break;
            }
        }*/

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.attendance = async (req, res) => {
    try {
        const studentId = req.query.si;
        const date = req.query.d;
        const divisionId = req.query.di;
        const orgId = req.user.orgId;

// Construct the query object
        let query = {
            orgId,
            divisionId,
            'dateVal': { '$gte': date, '$lte': await getLastDayOfMonth(date) },
            deletedDate: null,
            'item.si': studentId // Using dot notation to simplify the query
        };

// Fetch the attendance records
        const list = await Attendance.find(query).select('id dateVal item').sort({ dateVal: 1 });
        let resArr = [];

// Process the list if it contains any records
        if (list.length > 0) {
            for (let record of list) {
                const { id, dateVal, item } = record;
                const filteredItems = item.filter(entry => entry.si === studentId);

                for (let entry of filteredItems) {
                    resArr.push({
                        i: id,
                        n: entry.n,
                        d: dateVal,
                        ip: entry.ip,
                        il: entry.il,
                        r: entry.r
                    });
                }
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resArr));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

async function getStudentResult(type, item) {

    let result = {};
    switch (type) {
        case 'main':
            const activities = [
                {
                    "m": "English chapter 3 study materials have bee uploaded.",
                    "t": "material",
                    "d": "2024-05-22T09:16:01.788+00:00"
                },
                {
                    "m": "Arts day festival images have been added to school gallery",
                    "t": "gallery",
                    "d": "2024-05-22T09:16:01.788+00:00"
                }];

            const name = [item.firstName, item.middleName, item.lastName].filter(Boolean).join(' ');
            const pi = await getFileUrl(item.id, 'STUDENT_IMAGE')??null;

            result = {
                "isStatic": true,
                "i": item.id,
                "n": name,
                "pi": pi,
                d: item.division?.get('name'),
                ci: item.class.get('id'),
                di: item.division?.get('id'),
                "rn": item.rollNo,
                "an": item.regNo,
                a: activities,
                c: {"f": 5, "at": 6, "ac": 8}
            }
            break;
        case 'personal':
            result = {
                i: item.id,
                c: item.class.get('name'),
                d: item.division?.get('name'),
                ci: item.class.get('id'),
                di: item.division?.get('id'),
                do: item.dob,
                g: item.gender,
                bg: item.blood,
                fwi: item.feeWaiverCategory,
                fw: item.feeWaiverCategoryVal?.get('name'),
                hn: item.houseVal?.get('name'),
                sc: item.categoryVal?.get('name')
            }
            break;

        case 'contact':
            result = {
                i: item.id,
                e: item.email,
                co: item.country,
                s: item.state,
                c: item.city,
                a: item.presentAddress,
                is: item.isSameAddress,
                p: item.phone,
                m: item.mobile
            }
            break;
        case 'guardian':
            const parent = item.parent;
            const guarFirstName = parent.get('firstName');
            const guarLastName = parent.get('lastName');
            let guardian = guarFirstName;
            if (guarLastName) {
                guardian = guarFirstName + ' ' + guarLastName;
            }
            result = {
                i: item.id,
                n: guardian,
                r: item.relation,
                ed: parent.get('education'),
                e: parent.get('email'),
                go: parent.get('occupation'),
                sa: parent.get('income'),
                p: parent.get('phoneNumber'),
                a: parent.get('address'),
                c: parent.get('city'),
                co: parent.get('country'),
                s: parent.get('state'),
                gm: parent.get('mobile'),
            }
            break;

        case 'parents':
            result = {
                i: item.id,
                pfn: item.fatherName,
                pfm: item.fatherMobile,
                pfj: item.fatherJob,
                pmn: item.motherName,
                pmm: item.motherMobile,
                pmj: item.motherJob
            }
            break;

        case 'health':
            result = {
                i: item.id,
                hdc: item.complexion,
                w: item.weight,
                h: item.height,
                im: item.identificationMark,
                ch: item.clinicalHistory,
                ah: item.allergicHistory,
                hen: item.emerContactName,
                hec: item.emerContactNumber
            }
            break;

        case 'previous':
            result = {
                i: item.id,
                psn: item.prevSchoolName,
                psa: item.prevSchoolAddress,
                pq: item.qualification,
                mld: await getFileUrl(item.id, 'STUDENT_MARK_DOC'),
                bcd: await getFileUrl(item.id, 'STUDENT_BIRTH_CERTIFICATE'),
                tcd: await getFileUrl(item.id, 'STUDENT_TRANSFER_CERTIFICATE'),
                ccd: await getFileUrl(item.id, 'STUDENT_CASTE_CERTIFICATE'),
                mcd: await getFileUrl(item.id, 'STUDENT_MIGRATION_CERTIFICATE'),
                ad: await getFileUrl(item.id, 'STUDENT_AFFIDAVIT')
            }
            break;
    }
    return result;
}

async function getLastDayOfMonth(dateString) {
    const firstDayOfMonth = new Date(dateString);
    const year = firstDayOfMonth.getFullYear();
    const month = firstDayOfMonth.getMonth();

    // Create a new date object for the first day of the next month
    const firstDayOfNextMonth = new Date(year, month + 1, 1);

    // Subtract one day from the first day of the next month to get the last day of the current month
    const lastDayOfMonth = new Date(firstDayOfNextMonth - 1);

    // Format the date as YYYY-MM-DD
    const yearLast = lastDayOfMonth.getFullYear();
    const monthLast = String(lastDayOfMonth.getMonth() + 1).padStart(2, '0');
    const dateLast = String(lastDayOfMonth.getDate()).padStart(2, '0');

    return `${yearLast}-${monthLast}-${dateLast}`;
}

module.exports.getLastDayOfMonth = getLastDayOfMonth;
