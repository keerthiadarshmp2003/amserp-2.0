
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Division = require("../../models/Division");
const {getLastDayOfMonth} = require("../../cms/controller/parent");
const {getSignedGetUrl, getAllFilesByReference, getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const StudyMaterial = require("../../models/StudyMaterial");
const Subject = require("../../models/Subject");
const File = require("../../models/File");
const User = require("../../modules/f12-node-user-app/models/User");
const logger = new Logger(process.env.LOG_LEVEL);
const moment = require('moment-timezone');
const {sendNotification} = require("../../modules/f12-node-user-app/utils/notification-util");
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const Student = require("../../models/Student");
const {getTemplate, mapWildcard} = require("../library/base");

exports.addStudyMaterial = async (req, res) => {
    try {
        const {
            t: title, d: description, at: reference, s: subjectId, a: referenceId, ci : classId, di : divisionId,
            ia : isActive
        } = req.body;
        const { orgId, id: userId } = req.user;

        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('id').sort({'createdDate' : -1});
        const academicYearId = academicData.id;

        let [subjectData] = await Promise.all([
            await Subject.findOne({ deletedDate : null, orgId : orgId, id : subjectId }).select('id _id')
        ]);

        let studentList = {};
        let studentIds = '';
        if (reference === 'STUDENT') {
            studentIds = referenceId.split(',');
            studentList = await Student.find( { isActive : true, id : {'$in' : studentIds }, isWithdraw : false, academicYearId : academicYearId }).select('id _id firstName middleName lastName').populate('parent', 'firstName lastName phoneNumber');
        }
        const teacher = await User.findOne({ id : req.user.id }).select('_id');
        const date = new Date();
        const istTime = moment(date).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
        const studyMaterialReq = new StudyMaterial({
            id: getUuid(),
            orgId,
            academicYearId,
            title,
            isActive,
            description,
            subjectId,
            subject: subjectData._id,
            reference,
            teacher: teacher._id,
            classId,
            divisionId: [divisionId],
            studentIds,
            deletedDate: null,
            createdBy: userId,
            createdDate: istTime
        });

        const savedStudyMaterial = await studyMaterialReq.save();

        //SEND PUSH NOTIFICATION
        const userData = await User.findOne({ id: userId }).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
        let body = savedStudyMaterial.title;
        let titleVal = 'New study material added';
        //GET TEMPLATE
        const templateData = await getTemplate(orgId, 'study-material');
        if (templateData) {
            const wildcardValues = {
                studymaterial: savedStudyMaterial.title
            };
            body = await mapWildcard(templateData.description, wildcardValues);
            titleVal = await mapWildcard(templateData.name, wildcardValues);
        }
        if (reference === 'STUDENT') {
            for (let i = 0; i < studentIds.length; i++) {
                sendNotification('STUDY_MATERIAL_NOTIFICATION', savedStudyMaterial.id, userName, titleVal, '', body);
            }
        } else {
            sendNotification('STUDY_MATERIAL_NOTIFICATION', savedStudyMaterial.id, userName, titleVal, '', body);
        }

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
            m: "StudyMaterial has been created successfully",
            i: savedStudyMaterial.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewStudyMaterial", exception.title));
    }
}

exports.studyMaterials = async (req, res) => {
    try {
        const { di: divisionId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            divisionId : {'$in' : [divisionId]},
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
        const fields = 'id title description createdDate isActive';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            StudyMaterial.find(query).select(fields).
            populate('subject', 'name').
            populate('teacher', 'id firstName').
            sort(order).limit(limit).skip(skip).exec(),
            StudyMaterial.countDocuments(query).exec()
        ]);

        const result = await Promise.all(list.map(async ({id, title, description, subject, createdDate, teacher, isActive}) => ({
            i: id,
            t: title,
            ia: isActive,
            de: description,
            s: subject.get('name'),
            d: createdDate,
            td: {
                id: teacher?.get('id'),
                n: teacher?.get('firstName'),
                i: await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE'),
            }
        })));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveStudyMaterial", exception.title));
    }
};

exports.viewStudyMaterial = async (req, res) => {
    try {
        const fields = 'id title reference isActive description divisionId createdBy';
        const item = await StudyMaterial.findOne({ id: req.params.id, deletedDate: null }).select(fields).populate('subject', 'id name');

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        
        let studyFilesRes = [];
        const studyFiles = await getAllFilesByReference(req.params.id, ['STUDY_MATERIAL_DOC']);
        if (studyFiles) {
            for (let i = 0; i < studyFiles.length; i++) {
                const item = studyFiles[i];
                const fileData = await File.findOne({ id: item.id, deletedDate : null });
                const studyImageUrl = await getSignedGetUrl(item.info.name, item.id);
                studyFilesRes.push({
                    i: item.id,
                    fu: studyImageUrl,
                    fn: fileData.info?.get('name'),
                    ft: fileData.info?.get('contentType'),
                });
            }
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
            t: item.title,
            ia: item.isActive,
            d: item.description,
            r: item.reference,
            cb: createdByName,
            si: item.subject.get('id'),
            su: item.subject.get('name'),
            a: studyFilesRes,
            at: classDivArr
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.title));
    }
};

exports.shareToDivisions = async (req, res) => {
    try {

        const division = req.body.di;
        const divisionIds = division.split(',');
        const id = req.params.id;

        await StudyMaterial.findOneAndUpdate({ id: id, deletedDate : null }, { $set: { divisionId : divisionIds } }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Study Material has been shared successfully",
            i: id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewAlbum", exception.title));
    }

}

exports.removeToDivisions = async (req, res) => {
    try {

        const division = req.body.di;
        const id = req.params.id;

        const item = await StudyMaterial.findOne({ id : id }).select('divisionId');
        let divisionArr = item.divisionId;
        const index = divisionArr.findIndex(i => i === division);
        if (index >= 0) {
            divisionArr.splice(index, 1);
        }
        await StudyMaterial.findOneAndUpdate({ id: id, deletedDate : null }, { $set: { divisionId : divisionArr } }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Division has been removed successfully",
            i: id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewAlbum", exception.title));
    }

}

exports.deleteStudyMaterial = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await StudyMaterial.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            await File.updateMany(
                { referenceId: req.params.id, imageType: 'STUDY_MATERIAL_DOC', deletedDate: null },
                { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Study material deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}