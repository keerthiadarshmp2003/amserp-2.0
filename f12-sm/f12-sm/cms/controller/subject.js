
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const { isTeacher } = require('../../modules/f12-node-user-app/utils/util');
const Subject = require('../../models/Subject');
const DivisionSubjectTeacherLink = require('../../models/DivisionSubjectTeacherLink');
const Academics = require('../../models/Academics');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const Student = require("../../models/Student");
const StudentClassLink = require("../../models/StudentClassLink");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addNew = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('_id id').sort({'createdDate' : -1});
        const academicId = academicData.id;
        const existSubject = await Subject.countDocuments({ name : req.body.n, orgId : orgId, academicId : academicId, deletedDate : null });
        if (existSubject > 0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("UniqueSubject", "Please add another subject"));
        }

        const subjectReq = new Subject({
            id: getUuid(),
            orgId: req.user.orgId,
            academicId: academicId,
            name: req.body.n,
            code: req.body.c,
            description: req.body.d,
            isActive: req.body.ia,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        const savedSubject = await subjectReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Subject has been created successfully",
            i: savedSubject.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewSubject", exception.message));
    }

}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId : req.user.orgId };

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
        if (req.query.ia) {
            query.isActive = true;
        }

        query.deletedDate = { '$eq': null };
        let result = [];
        let totalItems = 0;
        const isTeacherVal = await isTeacher(req.user.id, req.user.orgId);
        if (isTeacherVal) {
            query.teacherId = req.user.id;
            query.subjectId = { '$ne' : null };
            const fields = 'id subjectId';
            const order = {createdDate: 1};
            // Fetch the linked subjects
            const list = await DivisionSubjectTeacherLink.find(query).select(fields).sort(order).exec();

            // Extract unique subject IDs
            let subjectIds = new Set();
            list.forEach(item => {
                item.subjectId.split(',').forEach(part => subjectIds.add(part));
            });
            subjectIds = [...subjectIds];

            // Fetch the subjects details
            const subjects = await Subject.find({ id: { '$in': subjectIds } })
                .limit(limit)
                .skip(skip)
                .select('id name code isActive');

            // Get total count of the subjects
            totalItems = await Subject.countDocuments({ id: { '$in': subjectIds } }).exec();

            // Prepare the result
            result = subjects.map(subject => ({
                i: subject.id,
                n: subject.name,
                c: subject.code,
                ia: subject.isActive
            }));
        } else {
            const fields = 'id name code isActive';
            logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
            const order = {createdDate: 1};
            const list = await Subject.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
            totalItems = await Subject.countDocuments(query).exec();
            for (let i = 0; i < list.length; i++) {
                result.push({
                    i: list[i].id,
                    n: list[i].name,
                    c: list[i].code,
                    ia: list[i].isActive
                })
            }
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

        const currentItem = await Subject.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("SubjectNotRetrieved", "Subject could not be fetched"));
        }
        const existSubject = await Subject.countDocuments({ name : req.body.n, id : { '$ne' : currentItem.id }, orgId : req.user.orgId, deletedDate : null });
        if (existSubject > 0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("UniqueSubject", "Please add another subject"));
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
        if (req.body.ia !== currentItem.ia) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await Subject.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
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
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("SubjectNotRetrieved", "Subject could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("SubjectNotRetrieved", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const fields = 'id name code description isActive';
        const item = await Subject.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                c: item.code,
                d: item.description,
                ia: item.isActive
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
        const updatedItem = await Subject.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Subject status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Subject does not exist"));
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
        const updatedItem = await Subject.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Subject status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
