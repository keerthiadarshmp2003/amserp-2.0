const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../f12-node-user-app/utils/logger');
const {getUuid} = require("../../../f12-node-user-app/utils/database-util");
const Client = require("../../models/Client");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addItem = async (req, res) => {
    try {

        const orgId = req.body.orgId??req.user.orgId;
        const saveReq = new Client({
            id: getUuid(),
            orgId: orgId,
            name: req.body.name,
            description: req.body.description,
            taxId: req.body.taxId,
            email: req.body.email,
            phoneNumber: req.body.phoneNumber,
            address: req.body.address,
            status: req.body.status,
            lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedDate: null,
            createdBy: req.user.id
        });
        const savedData = await saveReq.save();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Client created successfully",
            id: savedData.id
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        const orgId = req.query.orgId??req.user.orgId;

        let limit = 0, skip = 0, searchString = '',
            query = {
                //createdBy: req.user.id,
                deletedDate : null,
                orgId: orgId
            };

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.$or = [{'name': new RegExp(searchString, 'i')}, {'email': new RegExp(searchString, 'i')}];
        }
        if (req.query.status) {
            query.status = req.query.status
        }
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await Client.find(query).sort(order).select('id name email phoneNumber status taxId description').limit(limit).skip(skip).exec();
        const totalItems = await Client.countDocuments(query).exec();
        let responseData = [];
        for (let i = 0; i < list.length; i++) {
            responseData.push({
                id: list[i].id,
                name: list[i].name,
                description: list[i].description,
                status: list[i].status,
                phoneNumber: list[i].phoneNumber,
                taxId: list[i].taxId,
                email: list[i].email
            });
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseData, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const item = await Client.findOne({ id: req.params.id, deletedDate: null });
        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClientNotRetrieved", "Client could not be fetched"));
        } else {
            const result = {
                id: item.id,
                name: item.name,
                status: item.status,
                taxId: item.taxId,
                description: item.description,
                phoneNumber: item.phoneNumber,
                address: item.address,
                email: item.email
            };
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ClientNotRetrieved", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const currentItem = await Client.findOne({ id: req.params.id, deletedDate: null }).select('id status').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClientNotRetrieved", "Client could not be fetched"));
        }

        let dataToUpdate = {
            lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            lastUpdatedBy: req.user.id
        }
        if (req.body.name) {
            dataToUpdate['name'] = req.body.name;
        }
        if (req.body.email) {
            dataToUpdate['email'] = req.body.email;
        }
        if (req.body.description) {
            dataToUpdate['description'] = req.body.description;
        }
        if (req.body.phoneNumber) {
            dataToUpdate['phoneNumber'] = req.body.phoneNumber;
        }
        if (req.body.taxId) {
            dataToUpdate['taxId'] = req.body.taxId;
        }
        if (req.body.address) {
            dataToUpdate['address'] = req.body.address;
        }
        if (req.body.status) {
            dataToUpdate['status'] = req.body.status;
        }
        const item = await Client.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: item.id,
                name: item.name,
                status: item.status,
                phoneNumber: item.phoneNumber,
                address: item.address,
                taxId: item.taxId,
                email: item.email,
                createdDate: item.createdDate
            }));
        } else {
            logger.info("Unable to fetch valid Client");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClientNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ClientNotRetrieved", exception.message));
    }
}

exports.deleteItem = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const item = await Client.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Client deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ClientNotRetrieved", "Alert does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ClientNotRetrieved", exception.message));
    }
}
