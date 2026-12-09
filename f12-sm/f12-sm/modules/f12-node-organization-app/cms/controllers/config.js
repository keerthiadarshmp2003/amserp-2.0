const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../f12-node-user-app/utils/logger');
const Organization = require('../../models/Organization');
const { getUuid} = require('../../../f12-node-user-app/utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);

exports.addConfig = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        if (!req.body.key || !req.body.value) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidData", "Add key and value"));
        }
        const orgData = await Organization.findOne({ id : orgId }).select('id config');
        const existConfig = orgData.config??[];

        if (existConfig) {
            // Check if a configuration with the same key exists
            const existingKeyIndex = existConfig.findIndex(config => config.key === req.body.key);

            if (existingKeyIndex !== -1) {
                // Update the existing config's value
                existConfig[existingKeyIndex].value.push(
                    ...req.body.value.map(item => ({
                        ...item,
                        id: getUuid() // Add a unique id to each item in the value array
                    }))
                );
            } else {
                // Add a new configuration object if the key does not exist
                existConfig.push({
                    id: getUuid(),
                    key: req.body.key,
                    value: req.body.value.map(item => ({
                        ...item,
                        id: getUuid() // Add a unique id to each item in the value array
                    }))
                });
            }

            await Organization.findOneAndUpdate(
                { id: orgId },
                { $set: { config: existConfig } },
                {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }
            ).exec();
        } else {
            // Create a new configuration if it does not exist
            const config = [{
                id: getUuid(),
                key: req.body.key,
                value: req.body.value.map(item => ({
                    ...item,
                    id: getUuid() // Add a unique id to each item in the value array
                }))
            }];

            await Organization.findOneAndUpdate(
                { id: orgId },
                { $set: { config: config } },
                {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }
            ).exec();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Config updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewConfig", exception.message));
    }
}

exports.configList = async (req, res) => {
    try {

        let query = { id : req.user.orgId };
        
        const item = await Organization.findOne(query).select('id config').exec();
        const config = item.config??[];
        let result = [];
        let totalItems = 0;

        if (config.length) {
            totalItems = config.length;
            for (let i = 0; i < config.length; i++) {
                result.push({
                    id: config[i].id,
                    key: config[i].key,
                })
            }
        }
        
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems.length
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.configValueList = async (req, res) => {
    try {

        const key = req.query.key;
        const query = { id: req.user.orgId, 'config.key': key };

// Fetch the matching organization document and filter the config
        const item = await Organization.findOne(query).select('config').exec();
        const config = item?.config.filter(cfg => cfg.key === key) ?? [];

// Build the result and calculate total items
        const result = config.map(cfg => ({ value: cfg.value }));
        const totalItems = result.length;

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result[0]?.value || [], {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.editConfig = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const id = req.params.id;
        const key = req.body.key;
        const values = {
            name: req.body.name,
            description: req.body.description,
            status: req.body.status,
        };

        const currentItem = await Organization.findOne({ id: orgId, 'config.key': key, deletedDate: null }).select('id config').exec();

        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }

        const config = currentItem?.config.find(cfg => cfg.key === key);
        if (!config) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ConfigKeyNotFound", `Config with key '${key}' not found`));
        }

        const itemIndex = config.value.findIndex(item => item.id === id);
        if (itemIndex === -1) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotFound", `${key} with the specified id not found`));
        }

        config.value[itemIndex] = {
            ...config.value[itemIndex],
            ...values
        };

        await Organization.findOneAndUpdate(
            { id: orgId, 'config.key': key },
            { $set: { 'config.$.value': config.value } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: `${key.charAt(0).toUpperCase() + key.slice(1)} updated successfully`
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.deleteConfigValue = async (req, res) => {
    try {
        const orgId = req.user.orgId;
        const id = req.params.id;
        const key = req.body.key;

        const currentItem = await Organization.findOne({
            id: orgId,
            'config.key': key,
            deletedDate: null
        }).select('id config').exec();

        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }

        const config = currentItem.config.find(cfg => cfg.key === key);
        if (!config) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ConfigKeyNotFound", `Config with key '${key}' not found`));
        }

// Access the 'value' array dynamically from the config
        const valueArray = config.value;

        if (!valueArray) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ValueArrayNotFound", `No value array found for key '${key}'`));
        }

// Find the index of the item to be removed by id
        const index = valueArray.findIndex(item => item.id === id);
        if (index === -1) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotFound", `Item with id '${id}' not found in '${key}'`));
        }
        valueArray.splice(index, 1);

        await Organization.findOneAndUpdate(
            { id: orgId, 'config.key': key },
            { $set: { [`config.$.value`]: valueArray } },  // Dynamically update the 'value' array for the key
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: `Item removed from '${key}' successfully`
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}
