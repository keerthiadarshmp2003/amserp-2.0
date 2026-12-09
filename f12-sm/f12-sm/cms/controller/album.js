
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Student = require("../../models/Student");
const {getFileUrl, getAllFilesByReference, getSignedGetUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const Album = require("../../models/Album");
const File = require("../../models/File");
const Division = require("../../models/Division");
const StudentClassLink = require("../../models/StudentClassLink");
const {getLastDayOfMonth} = require("../../cms/controller/parent");
const User = require("../../modules/f12-node-user-app/models/User");
const {sendNotification} = require("../../modules/f12-node-user-app/utils/notification-util");
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const {getTemplate, mapWildcard} = require("../library/base");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addAlbum = async (req, res) => {
    try {
        const {
            t: title, at: reference, a: referenceId, ci : classId, di : divisionId, ia : isActive
        } = req.body;
        const { orgId, id: userId } = req.user;

        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('id').sort({'createdDate' : -1});
        const academicYearId = academicData.id;
        const currentDate = new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000));

        let studentIds = '';
        let studentList = {};
        if (reference === 'STUDENT') {
            studentIds = referenceId.split(',');
            studentList = await Student.find( { isActive : true, id : {'$in' : studentIds }, isWithdraw : false, academicYearId : academicYearId }).select('id _id firstName middleName lastName').populate('parent', 'firstName lastName phoneNumber');
        }
        const teacher = await User.findOne({ id : req.user.id }).select('_id');
        const albumReq = new Album({
            id: getUuid(),
            orgId,
            academicYearId,
            title,
            reference,
            classId,
            isActive,
            teacher: teacher._id,
            divisionId : [divisionId],
            studentIds,
            deletedDate: null,
            createdBy: userId,
            createdDate: currentDate
        });

        const savedAlbum = await albumReq.save();

        //SEND PUSH NOTIFICATION
        const userData = await User.findOne({ id: userId }).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
        let body = savedAlbum.title;
        let titleVal = 'Event gallery updated';
        //GET TEMPLATE
        const templateData = await getTemplate(orgId, 'album');
        if (templateData) {
            const wildcardValues = {
                event: savedAlbum.title,
                startdate: '',
                enddate: ''
            };
            body = await mapWildcard(templateData.description, wildcardValues);
            titleVal = await mapWildcard(templateData.name, wildcardValues);
        }
        sendNotification('ALBUM_NOTIFICATION', savedAlbum.id, userName, titleVal, '', body);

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
        await notifyGuardian(savedCampaign.id, studentIds.split(','), req.user.orgId, savedCampaign.item, req.user.id);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Album has been created successfully",
            i: savedAlbum.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewAlbum", exception.title));
    }
}

exports.albums = async (req, res) => {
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
        const fields = 'id title description createdDate isActive like';
        const order = { createdDate: -1 };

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

            const isLikedByUser = like?.some(element => element.createdBy === req.user.id) ?? false;
            const teacherProfileImageUrl = await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE');

            return {
                i: id,
                t: title,
                ia: isActive,
                d: createdDate,
                il: isLikedByUser,
                td: {
                    id: teacher?.get('id'),
                    n: teacher?.get('firstName'),
                    i: teacherProfileImageUrl,
                },
                a: albumFilesRes
            };
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveAlbum", exception.title));
    }
};

exports.viewAlbum = async (req, res) => {
    try {
        const fields = 'id title studentIds reference divisionId likeCount like createdDate createdBy isActive';
        const item = await Album.findOne({ id: req.params.id, deletedDate: null }).select(fields).populate('teacher', 'id firstName');
        const teacher = item.teacher;
        const teacherProfileImageUrl = await getFileUrl(teacher?.get('id'), 'PROFILE_IMAGE');

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        let studentArr = [];
        if (item.studentIds) {
            const studentList = await Student.find({
                id: { '$in': item.studentIds.split(',') },
                deletedDate: null
            }).select('firstName middleName lastName').exec();

            studentArr = studentList.map(({ firstName, middleName, lastName }) => {
                return [firstName, middleName, lastName].filter(Boolean).join(' ');
            });
        }

        let albumFilesRes = [];
        const albumFiles = await getAllFilesByReference(req.params.id, ['ALBUM_DOC']);
        if (albumFiles) {
            for (let i = 0; i < albumFiles.length; i++) {
                const item = albumFiles[i];
                const fileData = await File.findOne({ id: item.id, deletedDate : null }).select('id info like likeCount');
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
        const isLiked = item?.like?.some(element => element.createdBy === req.user.id) ?? false;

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
            d: item.createdDate,
            cb: createdByName,
            il: isLiked,
            td: {
                id: teacher.get('id'),
                n: teacher.get('firstName'),
                i: teacherProfileImageUrl,
            },
            a: albumFilesRes
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.title));
    }
};

exports.shareAlbumToDivisions = async (req, res) => {
    try {

        const division = req.body.di;
        const divisionIds = division.split(',');
        const id = req.params.id;

        await Album.findOneAndUpdate({ id: id, deletedDate : null }, { $set: { divisionId : divisionIds } }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Album has been shared successfully",
            i: id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewAlbum", exception.title));
    }

}

exports.removeAlbumToDivisions = async (req, res) => {
    try {

        const division = req.body.di;
        const id = req.params.id;

        const item = await Album.findOne({ id : id }).select('divisionId');
        let divisionArr = item.divisionId;
        const index = divisionArr.findIndex(i => i === division);
        if (index >= 0) {
            divisionArr.splice(index, 1);
        }
        await Album.findOneAndUpdate({ id: id, deletedDate : null }, { $set: { divisionId : divisionArr } }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Division has been removed successfully",
            i: id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewAlbum", exception.title));
    }

}

exports.likeAlbum = async (req, res) => {
    try {

        const albumId = req.params.id;
        const albumData = await Album.findOne({ id : albumId, deletedDate : null }).select('_id id academicYearId likeCount like');
        const likeCount = albumData.likeCount;
        const likeArr = albumData.like??[];

        if (likeArr) {
            const index = likeArr.findIndex(i => i.createdBy === req.user.id);
            if (index >= 0) {
                likeArr.splice(index, 1);
                await Album.findOneAndUpdate({ id : albumData.id, deletedDate : null },
                    { $set: { likeCount : likeCount-1, like : likeArr } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            } else {
                likeArr.push({
                    id : getUuid(),
                    createdBy: req.user.id
                });
                await Album.findOneAndUpdate({ id : albumData.id, deletedDate : null },
                    { $set: { likeCount : likeCount+1, like : likeArr } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            }
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Liked successfully"
        }));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.deleteAlbum = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Album.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            await File.updateMany(
                { referenceId: req.params.id, imageType: 'ALBUM_DOC', deletedDate: null },
                { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Album deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
