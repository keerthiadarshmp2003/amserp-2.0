
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Class = require('../../models/Class');
const Academics = require('../../models/Academics');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);
const File = require("../../models/File");
const {getSignedGetUrl, getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");

exports.addNew = async (req, res) => {
    try {

        const academicId = req.body.ai;
        const academicData = await Academics.findOne({ id : academicId }).select('_id');
        const classReq = new Class({
            id: getUuid(),
            orgId: req.user.orgId,
            academicId: academicId,
            academic: academicData._id,
            name: req.body.n,
            code: req.body.c,
            attendanceType: req.body.at,
            isActive: req.body.ia,
            minAttendance: req.body.ma,
            totalWorkingDays: req.body.twd,
            syllabus: req.body.s,
            description: req.body.d,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        const savedClass = await classReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Class has been created successfully",
            i: savedClass.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null };
        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : req.user.orgId }).select('id').sort({'createdDate' : -1});
        let academicId = req.query.ai;
        if (academicId) {
            //academicId = academicData.id;
            query.academicId = academicId;
        }
        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.name = new RegExp(searchString, 'i');
        }

        const fields = 'id name code attendanceType minAttendance syllabus isActive';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await Class.find(query).select(fields).populate('academic', 'name startDate endDate').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Class.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                n: list[i].name,
                c: list[i].code,
                at: list[i].attendanceType,
                an: list[i].academic?.get('name'),
                sd: list[i].academic?.get('startDate'),
                ed: list[i].academic?.get('endDate'),
                ia: list[i].isActive,
                ma: list[i].minAttendance,
                s: list[i].syllabus
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const currentItem = await Class.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClassNotRetrieved", "Class could not be fetched"));
        }

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.c) {
            dataToUpdate['code'] = req.body.c;
        }
        if (req.body.d) {
            dataToUpdate['description'] = req.body.d;
        }
        if (req.body.at) {
            dataToUpdate['attendanceType'] = req.body.at;
        }
        if (req.body.ma) {
            dataToUpdate['minAttendance'] = req.body.ma;
        }
        if (req.body.twd) {
            dataToUpdate['totalWorkingDays'] = req.body.twd;
        }
        if (req.body.s) {
            dataToUpdate['syllabus'] = req.body.s;
        }
        if (req.body.ia !== currentItem.ia) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await Class.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClassNotRetrieved", "Class could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ClassNotRetrieved", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const fields = 'id academicId name code attendanceType minAttendance totalWorkingDays syllabus description isActive';
        const item = await Class.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            //get files
            let syllabusFilesRes = [];
            const syllabusFiles = await File.find({ imageType: 'SYLLABUS_DOC', referenceId: item.id, deletedDate: null });
            if (syllabusFiles) {
                for (let i = 0; i < syllabusFiles.length; i++) {
                    const item = syllabusFiles[i];
                    const imageUrl = await getSignedGetUrl(`${item.info?.get('name')}`, item.id);
                    syllabusFilesRes.push({
                        i: item.id,
                        t: item.title,
                        sim: imageUrl
                    });
                }
            }

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                c: item.code,
                at: item.attendanceType,
                ma: item.minAttendance,
                twd: item.totalWorkingDays,
                s: item.syllabus,
                sim: syllabusFilesRes,
                d: item.description,
                ia: item.isActive,
                ai: item.academicId
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.changeStatus = async (req, res) => {
    try {

        const dataToUpdate = {
            isActive: req.body.ia
        }
        const updatedItem = await Class.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Class status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteItem = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Class.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Class deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.syllabus = async (req, res) => {
    try {

        const classId = req.params.id;
        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null, referenceId : classId, imageType : 'SYLLABUS_DOC' };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.name = new RegExp(searchString, 'i');
        }

        query.deletedDate = { '$eq': null };

        const fields = 'id title info';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: 1 };
        const list = await File.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await File.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                t: list[i].title,
                a: {
                    fn: list[i].info.get('name'),
                    fu: await getSignedGetUrl(`${list[i].info?.get('name')}`, list[i].id),
                    ft: list[i].info.get('contentType'),
                }
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveSyllabus", exception.message));
    }
}

exports.timetable = async (req, res) => {
    try {

        const divisionId = req.params.id;
        const fields = 'id info';
        const item = await File.findOne({ referenceId: divisionId, imageType : 'TIMETABLE_DOC', deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                fn: item.info.get('name'),
                fu: await getSignedGetUrl(`${item.info?.get('name')}`, item.id),
                ft: item.info.get('contentType'),
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
