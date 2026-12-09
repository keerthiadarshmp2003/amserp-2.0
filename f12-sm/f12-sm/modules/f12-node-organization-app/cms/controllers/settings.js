const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../f12-node-user-app/utils/logger');
const Organization = require('../../models/Organization');
const { getUuid} = require('../../../f12-node-user-app/utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);

exports.addSettings = async (req, res) => {
    try {

        const orgId = req.params.id;
        if (!req.body.k || !req.body.v) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidData", "Add key and value"));
        }
        if (await Organization.findOne({
            id: orgId, "settings.key": req.body.k
        })) {
            logger.info("Already exist");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidKey", "Association with the same key already exists"));
        }
        const orgData = await Organization.findOne({ id : orgId }).select('id settings');
        const existSettings = orgData.settings??[];

        let settings = [];
        if (existSettings) {
            existSettings.push({
                id: getUuid(),
                key : req.body.k,
                value : req.body.v
            });
            await Organization.findOneAndUpdate({ id: orgId }, { $set: { settings: existSettings } }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        } else {
            settings = {
                id: getUuid(),
                key : req.body.k,
                value : req.body.v
            }
            await Organization.findOneAndUpdate({ id: orgId }, { $set: { settings: settings } }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Setting updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewSettings", exception.message));
    }
}

exports.settingList = async (req, res) => {
    try {

        let query = { id : req.params.id };
        
        const item = await Organization.findOne(query).select('id settings').exec();
        const settings = item.settings??[];
        let result = [];
        let totalItems = 0;

        if (settings.length) {
            totalItems = settings.length;
            for (let i = 0; i < settings.length; i++) {
                result.push({
                    i: settings[i].id,
                    k: settings[i].key,
                    v: settings[i].value
                })
            }
        }
        
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.editSettings = async (req, res) => {
    try {

        const orgId = req.params.id;
        const id = req.body.i;
        const currentItem = await Organization.findOne({ id: orgId, deletedDate: null }).select('id settings').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }

        if (await Organization.findOne({
            "settings.id": {'$ne': id}, id: orgId, "settings.key": req.body.k
        })) {
            logger.info("Already exist");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidKey", "Association with the same key already exists"));
        }
        await Organization.findOneAndUpdate(
            {
                id: orgId,
                "settings.id": id
            },
            {
                $set: {
                    'settings.$.key': req.body.k,
                    'settings.$.value': req.body.v
                }
            });

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Setting updated successfully"
            }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.deleteSettings = async (req, res) => {
    try {

        const orgId = req.params.orgId;
        const id = req.params.id;
        const currentItem = await Organization.findOne({id: orgId, deletedDate: null}).select('id settings').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
        let settings = currentItem.settings;
        const index = settings.findIndex(i => i.id === id);
        if (index >= 0) {
            settings.splice(index, 1);
            await Organization.findOneAndUpdate({id: orgId},
                {$set: {settings: settings}},
                {new: true, upsert: false, useFindAndModify: false}).exec();
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "Settings value deleted successfully"
        }));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}
