
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Academics = require('../../models/Academics');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const {getLatestAcademicYear} = require("../library/base");
const {generateToken} = require("../../modules/f12-node-user-app/utils/token-util");
const User = require("../../modules/f12-node-user-app/models/User");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addNew = async (req, res) => {
    try {

        const startYear = req.body.sd.slice(0, 4);
        const endYear = req.body.ed.slice(0, 4);
        const startMonth = req.body.sd.slice(5, 7);
        const endMonth = req.body.ed.slice(5, 7);
        const academicsReq = new Academics({
            id: getUuid(),
            orgId: req.user.orgId,
            name: req.body.n,
            startDate: req.body.sd,
            endDate: req.body.ed,
            isActive: req.body.i,
            startYear: startYear,
            endYear: endYear,
            startMonth: startMonth,
            endMonth: endMonth,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        const savedAcademics = await academicsReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Academics has been created successfully",
            i: savedAcademics.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewPost", exception.message));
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

        query.deletedDate = { '$eq': null };

        const fields = 'id startYear endYear startMonth endMonth isActive';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await Academics.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Academics.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                sy: list[i].startYear,
                sm: list[i].startMonth,
                ey: list[i].endYear,
                em: list[i].endMonth,
                ia: list[i].isActive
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

exports.view = async (req, res) => {
    try {

        const fields = 'id name startYear endYear startMonth endMonth isActive startDate endDate';
        const item = await Academics.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                sd: item.startDate,
                ed: item.endDate,
                sy: item.startYear,
                ey: item.endYear,
                sm: item.startMonth,
                em: item.endMonth,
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

exports.edit = async (req, res) => {
    try {

        const currentItem = await Academics.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("AcademicsNotRetrieved", "Academics could not be fetched"));
        }
        const startYear = req.body.sd.slice(0, 4);
        const endYear = req.body.ed.slice(0, 4);
        const startMonth = req.body.sd.slice(5, 7);
        const endMonth = req.body.ed.slice(5, 7);
        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.sd) {
            dataToUpdate['startDate'] = req.body.sd;
            dataToUpdate['startYear'] = startYear;
            dataToUpdate['startMonth'] = startMonth;
        }
        if (req.body.ed) {
            dataToUpdate['endDate'] = req.body.ed;
            dataToUpdate['endYear'] = endYear;
            dataToUpdate['endMonth'] = endMonth;
        }
        if (req.body.ia !== currentItem.ia ) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await Academics.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                sd: item.startDate,
                ed: item.endDate,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.changeStatus = async (req, res) => {
    try {

        const dataToUpdate = {
            isActive: req.body.ia
        }
        const updatedItem = await Academics.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Academics status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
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
        const updatedItem = await Academics.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Academics deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.getLatestAcademicData = async (req, res) => {
    try {

        let academicId = '';
        let startDate = '';
        const academicData = await getLatestAcademicYear(req.user.orgId);
        academicId = academicData?.id;
        startDate = academicData?.startDate;
        const updatedUser = await User.findOne({ id: req.user.id }).select('id roles').exec();

        const token = await generateToken({user: {id: updatedUser.id, roles: updatedUser.roles, orgId: req.user.orgId, aid : academicId, aDate : startDate }});

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ai: academicId,
            ad: startDate,
            t: token,
            token: token
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
