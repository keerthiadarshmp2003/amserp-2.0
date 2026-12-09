
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Religion = require("../../models/Religion");
const User = require("../../modules/f12-node-user-app/models/User");
const logger = new Logger(process.env.LOG_LEVEL);
const moment = require('moment-timezone');

exports.addReligion = async (req, res) => {
    try {

        const {
            n: name, ia : isActive
        } = req.body;

        const { orgId, id: userId } = req.user;

        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('id').sort({'createdDate' : -1});
        const academicYearId = academicData.id;

        const date = new Date();
        const istTime = moment(date).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
        const religionReq = new Religion({
            id: getUuid(),
            orgId,
            academicYearId,
            isActive,
            name,
            createdBy: userId
        });

        const savedReligion = await religionReq.save();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Religion has been created successfully",
            i: savedReligion.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewReligion", exception.message));
    }
}

exports.religionList = async (req, res) => {
    try {
        const { l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            deletedDate: null,
            ...(searchString && { name: new RegExp(searchString, 'i') })
        };

        const fields = 'id name isActive createdDate';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Religion.find(query).select(fields).
            sort(order).limit(limit).skip(skip).exec(),
            Religion.countDocuments(query).exec()
        ]);

        const result = await Promise.all(
            list.map(async ({ id, name, isActive, createdDate }) => {
                return {
                    i: id,
                    n: name,
                    ia: isActive,
                    cd: createdDate
                };
            })
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveReligion", exception.message));
    }
};

exports.religionView = async (req, res) => {
    try {
        const fields = 'id name createdBy createdDate isActive';
        const item = await Religion.findOne({ id: req.params.id, deletedDate: null }).select(fields);

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        const createdBy = await User.findOne({ id : item.createdBy }).select('firstName lastName');
        const createdByName = [createdBy.firstName, createdBy.lastName].filter(Boolean).join(' ');
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            n: item.name,
            ia: item.isActive,
            cb: createdByName,
            d: item.createdDate
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.editReligion = async (req, res) => {
    try {

        const currentItem = await Religion.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ReligionNotRetrieved", "Religion could not be fetched"));
        }

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.ia !== currentItem.ia ) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await Religion.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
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
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ReligionNotRetrieved", "Religion could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ReligionNotRetrieved", exception.message));
    }
}

exports.deleteReligion = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Religion.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Religion deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
