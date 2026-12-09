
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Student = require("../../models/Student");
const Homework = require("../../models/Homework");
const Classwork = require("../../models/Classwork");
const StudyMaterial = require("../../models/StudyMaterial");
const Album = require("../../models/Album");
const {getLastDayOfMonth} = require("../../cms/controller/parent");
const {getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const Notice = require("../../models/Notice");
const Division = require("../../models/Division");
const User = require("../../modules/f12-node-user-app/models/User");
const logger = new Logger(process.env.LOG_LEVEL);
const moment = require('moment-timezone');
const { sendNotification } = require('../../modules/f12-node-user-app/utils/notification-util');
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const {getTemplate, mapWildcard} = require("../library/base");

exports.addNotice = async (req, res) => {
    try {

        const {
            m: message, p: priority, n: name, at: reference, a: referenceId, ci : classId, ia : isActive
        } = req.body;

        const divisionId = req.body.di??req.body.a;
        const { orgId, id: userId } = req.user;

        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('id').sort({'createdDate' : -1});
        const academicYearId = academicData.id;

        let studentIds = '';
        let studentList = {};
        if (reference === 'STUDENT') {
            studentIds = referenceId.split(',');
            studentList = await Student.find( { isActive : true, id : {'$in' : studentIds }, isWithdraw : false, academicYearId : academicYearId }).select('id _id firstName middleName lastName').populate('parent', 'firstName lastName phoneNumber');
        }

        const date = new Date();
        const istTime = moment(date).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
        const teacher = await User.findOne({ id : req.user.id }).select('_id');
        const noticeReq = new Notice({
            id: getUuid(),
            orgId,
            academicYearId,
            message,
            priority,
            isActive,
            name,
            reference,
            teacher: teacher._id,
            classId,
            divisionId,
            studentIds,
            deletedDate: null,
            createdBy: userId,
            createdDate: istTime
        });

        const savedNotice = await noticeReq.save();

        //SEND PUSH NOTIFICATION
        const userData = await User.findOne({ id: userId }).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
        let body = savedNotice.message;
        let titleVal = 'New classwork added';
        //GET TEMPLATE
        const templateData = await getTemplate(orgId, 'notice');
        if (templateData) {
            const wildcardValues = {
                noticehead: savedNotice.message,
                noticedescription: savedNotice.message
            };
            body = await mapWildcard(templateData.description, wildcardValues);
            title = await mapWildcard(templateData.name, wildcardValues);
        }
        sendNotification('NOTICE_NOTIFICATION', savedNotice.id, userName, titleVal, titleVal, body);

        //SEND WHATSAPP MESSAGE
        let result = [];
        for (let i = 0; i < studentList.length; i++) {
            result.push({
                id: studentList[i].id,
                studentName: studentList[i].firstName,
                guardianName: studentList[i].parent.get('firstName'),
                guardianPhone: studentList[i].parent.get('phoneNumber')
            })
        }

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
        await notifyGuardian(savedCampaign.id, studentIds.split(','), req.user.orgId, savedCampaign.item, req.user.id);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Notice has been created successfully",
            i: savedNotice.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewNotice", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {
        const { ci: classId, di: divisionId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            deletedDate: null,
            ...(searchString && { message: new RegExp(searchString, 'i') }),
            $or: [
                { divisionId : {'$in' : [divisionId]} },
               { $and: [
                        { classId: {'$in' : [classId]} },
                        { divisionId: [] }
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
        const fields = 'id message priority reference createdDate isActive';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Notice.find(query).select(fields).
            populate('teacher', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            Notice.countDocuments(query).exec()
        ]);

        const result = await Promise.all(
            list.map(async ({ id, reference, message, priority, createdDate, teacher, isActive }) => {
                const teacherId = teacher?.get('id');
                const teacherImageUrl = await getFileUrl(teacherId, 'PROFILE_IMAGE');
                return {
                    i: id,
                    t: reference,
                    ia: isActive,
                    m: message,
                    p: priority,
                    d: createdDate,
                    td: {
                        id: teacherId,
                        n: teacher?.get('firstName'),
                        i: teacherImageUrl,
                    }
                };
            })
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveNotice", exception.message));
    }
};

exports.view = async (req, res) => {
    try {
        const fields = 'id message priority studentIds reference divisionId createdBy isActive';
        const item = await Notice.findOne({ id: req.params.id, deletedDate: null }).select(fields);

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        let studentArr = [];
        if (item.studentIds) {
            const studentList = await Student.find({
                isActive : true,
                id: { '$in': item.studentIds.split(',') },
                deletedDate: null
            }).select('firstName middleName lastName').exec();

            studentArr = studentList.map(({ firstName, middleName, lastName }) => {
                return [firstName, middleName, lastName].filter(Boolean).join(' ');
            });
        }

        const divisionIds = item.divisionId??[];
        const divisions = await Division.find({ id: {'$in' : divisionIds}, deletedDate: null }).select('name').populate('class', 'name');
        let classDivArr = [];
        for (let j = 0; j < divisions.length; j++) {
            classDivArr.push({
                cn: divisions[j].class.get('name'),
                dn: divisions[j].name,
            })
        }
        const createdBy = await User.findOne({ id : item.createdBy }).select('firstName lastName');
        const createdByName = [createdBy.firstName, createdBy.lastName].filter(Boolean).join(' ');
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            t: item.reference,
            ia: item.isActive,
            m: item.message,
            p: item.priority,
            cb: createdByName,
            at: classDivArr
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.getLatestCount = async (req, res) => {
    try {
        const { ci: classId, di: divisionId, d: date } = req.query;

        const query = {
            deletedDate: null,
            createdDate: { '$gt' : date },
            $or: [
                { divisionId: divisionId },
                { $and: [
                        { classId: {'$in' : [classId]} },
                        { divisionId: "" }
                    ]},
                { isPublic: true }
            ]
        };

        const hwQuery = {
            createdDate: { '$gt' : date },
            divisionId : {'$in' : [divisionId]},
            deletedDate: null
        };

        const smQuery = {
            createdDate: { '$gt' : date },
            divisionId : {'$in' : [divisionId]},
            deletedDate: null
        };

        const albumQuery = {
            createdDate: { '$gt' : date },
            divisionId : {'$in' : [divisionId]},
            deletedDate: null
        };

        const cwQuery = {
            createdDate: { '$gt' : date },
            divisionId,
            deletedDate: null
        };

        const [noticeCount, hwCount, cwCount, smCount, albumCount] = await Promise.all([
            Notice.countDocuments(query).exec(),
            Homework.countDocuments(hwQuery).exec(),
            Classwork.countDocuments(cwQuery).exec(),
            StudyMaterial.countDocuments(smQuery).exec(),
            Album.countDocuments(albumQuery).exec(),
        ]);

        const result = {
            n : noticeCount,
            h : hwCount,
            c : cwCount,
            s : smCount,
            a : albumCount
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveData", exception.message));
    }
};

exports.deleteNotice = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Notice.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Notice deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
