
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const User = require("../../modules/f12-node-user-app/models/User");
const Subject = require("../../models/Subject");
const Student = require("../../models/Student");
const HomeworkStudentLink = require("../../models/HomeworkStudentLink");
const {getSignedGetUrl, getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const Homework = require("../../models/Homework");
const File = require("../../models/File");
const {sendNotification} = require("../../modules/f12-node-user-app/utils/notification-util");
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const { getTemplate, mapWildcard } = require('../library/base');
const logger = new Logger(process.env.LOG_LEVEL);

exports.addHomework = async (req, res) => {
    try {
        const {
            t: title, d: description, s: subjectId, at: reference, a: referenceId,
            ci : classId, di : divisionId, dd : dueDate, ia : isActive
        } = req.body;
        const { orgId, id: userId } = req.user;

        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('id').sort({'createdDate' : -1});
        const academicYearId = academicData.id;

        let [studentList, subjectData] = await Promise.all([
            await Student.find({ deletedDate : null, orgId : orgId, divisionId : divisionId, isActive : true, isWithdraw : false, academicYearId : academicYearId }).select('id _id firstName middleName lastName').populate('parent', 'firstName lastName phoneNumber'),
            await Subject.findOne({ deletedDate : null, orgId : orgId, id : subjectId }).select('id _id')
        ]);
        const currentDate = new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000));

        let studentIds = '';
        if (reference === 'STUDENT') {
            studentIds = referenceId.split(',');
            studentList = await Student.find( { isActive : true, id : {'$in' : studentIds }, isWithdraw : false, academicYearId : academicYearId }).select('id _id');
        } else {
            studentIds = studentList.map(item => item.id);
        }
        const teacher = await User.findOne({ id : req.user.id }).select('_id');

        const homeworkReq = new Homework({
            id: getUuid(),
            orgId,
            academicYearId,
            title,
            isActive,
            description,
            subjectId,
            subject: subjectData._id,
            dueDate,
            teacher: teacher._id,
            reference,
            classId,
            divisionId,
            deletedDate: null,
            createdBy: userId,
            createdDate: currentDate
        });

        const savedHomework = await homeworkReq.save();
        const addedBy = await User.findOne({ id : req.user.id }).select('_id');
        if (savedHomework) {
            for (let i = 0; i < studentList.length; i++) {
                const homeworkLinkReq = new HomeworkStudentLink({
                    id: getUuid(),
                    orgId,
                    studentId: studentList[i].id,
                    student: studentList[i]._id,
                    homeworkId: savedHomework.id,
                    homework: savedHomework._id,
                    addedBy: addedBy._id,
                    subject: subjectData._id,
                    deletedDate: null,
                    createdBy: userId,
                    createdDate: currentDate
                });

                await homeworkLinkReq.save();
            }
        }

        //SEND PUSH NOTIFICATION
        const userData = await User.findOne({ id: userId }).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
        let body = savedHomework.title;
        let titleVal = 'New homework added';
        //GET TEMPLATE
        const templateData = await getTemplate(orgId, 'homework');
        if (templateData) {
            const wildcardValues = {
                homework: savedHomework.title
            };
            body = await mapWildcard(templateData.description, wildcardValues);
            titleVal = await mapWildcard(templateData.name, wildcardValues);
        }
        if (reference === 'STUDENT') {
            for (let i = 0; i < studentIds.length; i++) {
                sendNotification('HOMEWORK_NOTIFICATION', savedHomework.id, userName, titleVal, '', body);
            }
        } else {
            sendNotification('HOMEWORK_NOTIFICATION', savedHomework.id, userName, titleVal, '', body);
        }

        //SEND WHATSAPP MESSAGE
        let result = [];
        for (let i = 0; i < studentList.length; i++) {
            result.push({
                id: studentList[i].id,
                studentName: studentList[i].firstName,
                guardianName: studentList[i].parent.get('firstName'),
                guardianPhone: studentList[i].parent.get('phoneNumber'),
                body: body
            })
        }

        const date = new Date();
        //Add to campaign
        const campaignArr = {
            orgId: req.user.orgId,
            name: titleVal,
            topic: titleVal,
            type: 'sms',
            content: body,
            scheduledDate: date.toISOString().split('T')[0],
            time: date.toISOString().split('T')[1].split('.')[0],
            description: body,
            totalCount: studentIds.length,
            item: result,
            createdBy: req.user.id
        }
        const savedCampaign = await createCampaign(campaignArr);
        const studentIdList = Array.isArray(studentIds) ? studentIds : String(studentIds || '').split(',').filter(Boolean);
        await notifyGuardian(savedCampaign.id, studentIdList, req.user.orgId, savedCampaign.item, req.user.id);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Homework has been created successfully",
            i: savedHomework.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewHomework", exception.title));
    }
}

exports.homeworks = async (req, res) => {
    try {
        const { di: divisionId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            divisionId,
            deletedDate: null,
            ...(searchString && { title: new RegExp(searchString, 'i') })
        };
        if (req.query.d) {
            query.createdDate = {
                $gte: new Date(`${req.query.d}T00:00:00.000Z`),
                $lt: new Date(`${req.query.d}T23:59:59.999Z`)
            }
        }
        const fields = 'id title description dueDate isActive';
        const order = { dueDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Homework.find(query).select(fields).
            populate('subject', 'name').
                populate('teacher', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            Homework.countDocuments(query).exec()
        ]);

        const result = await Promise.all(list.map(async ({ id, title, description, subject, dueDate, teacher, isActive }) => ({
            i: id,
            t: title,
            ia: isActive,
            de: description,
            s: subject.get('name'),
            d: dueDate,
            td: {
                id: teacher?.get('id'),
                n: teacher?.get('firstName'),
                i: await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE'),
            }
        })));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveHomeworks", exception.title));
    }
};

exports.viewHomework = async (req, res) => {
    try {
        const fields = 'id title description reference dueDate isActive fileIds';
        const isParent = req.query.isParent;

        const homeworkQuery = Homework.findOne({ id: req.params.id, deletedDate: null }).select(fields).populate('subject', 'id name').populate('teacher', 'firstName lastName');

        let item, students;

        if (isParent) {
            const academicData = await Academics.findOne({ isActive : true, deletedDate: null, orgId: req.user.orgId }).select('id').sort({ createdDate: -1 });
            const studentList = await Student.find({ isActive : true, academicYearId: academicData.id, parentId: req.user.id, deletedDate: null, orgId: req.user.orgId }).select('id').exec();
            const studentIds = studentList.map(item => item.id);

            [item, students] = await Promise.all([
                homeworkQuery,
                HomeworkStudentLink.find({ homeworkId: req.params.id, studentId: { '$in': studentIds }, deletedDate: null })
                    .select('id isCompleted')
                    .populate('student', 'id firstName middleName lastName')
                    .populate('addedBy', 'firstName lastName')
            ]);
        } else {
            [item, students] = await Promise.all([
                homeworkQuery,
                HomeworkStudentLink.find({ homeworkId: req.params.id, deletedDate: null })
                    .select('id isCompleted')
                    .populate('student', 'id firstName middleName lastName')
                    .populate('addedBy', 'firstName lastName')
            ]);
        }

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        const studentArr = await Promise.all(students.map(async ({ id, student, addedBy, isCompleted }) => {
            const name = [student?.firstName, student?.middleName, student?.lastName].filter(Boolean).join(' ');
            const addedByName = [addedBy.firstName, addedBy.lastName].filter(Boolean).join(' ');
            const pi = await getFileUrl(student?.id, 'STUDENT_IMAGE') ?? null;

            return {
                i: id,
                st: name,
                si: pi,
                ab: addedByName,
                ic: isCompleted
            };
        }));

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

        const createdBy = [item.teacher?.firstName, item.teacher?.lastName].filter(Boolean).join(' ');
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            t: item.title,
            d: item.description,
            ia: item.isActive,
            dd: item.dueDate,
            cb: createdBy,
            su: item.subject.get('name'),
            si: item.subject.get('id'),
            r: item.reference,
            s: studentArr,
            a: attachments
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.deleteHomework = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Homework.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            await HomeworkStudentLink.updateMany(
                { homeworkId: req.params.id, deletedDate: null },
                { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Homework deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
