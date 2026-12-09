
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../../../modules/f12-node-user-app/utils/database-util");
const User = require("../../../../modules/f12-node-user-app/models/User");
const OrganizationMemberLink = require("../../../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const Campaign = require("../../models/Campaign");
const CampaignUserLink = require("../../models/CampaignUserLink");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addCampaign = async (req, res) => {
    try {

        const {
            n: name, to: topic, t : type, c : content, sd : scheduledDate, ti: time, d : description
        } = req.body;

        const { orgId, id: userId } = req.user;
        const existItem = await Campaign.countDocuments({ type : req.body.r, orgId : orgId, deletedDate : null });
        if (existItem > 0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("UniqueItem", "Please add another item"));
        }
        const itemReq = new Campaign({
            id: getUuid(),
            orgId,
            name,
            topic,
            type,
            content,
            scheduledDate,
            time,
            description,
            createdBy: userId
        });

        const savedItem = await itemReq.save();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Item has been created successfully",
            i: savedItem.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewItem", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {
        const { l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            orgId: req.user.orgId,
            deletedDate: null,
            ...(searchString && { name: new RegExp(searchString, 'i') })
        };

        const fields = 'id name topic type scheduledDate time';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Campaign.find(query).select(fields).
            sort(order).limit(limit).skip(skip).exec(),
            Campaign.countDocuments(query).exec()
        ]);

        const result = await Promise.all(
            list.map(async ({ id, name, topic, type, scheduledDate, time }) => {
                return {
                    i: id,
                    n: name,
                    to: topic,
                    t: type,
                    ti: time,
                    sd: scheduledDate
                };
            })
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveItem", exception.message));
    }
};

exports.view = async (req, res) => {
    try {
        const fields = 'id name topic type description content scheduledDate time';
        const item = await Campaign.findOne({ id: req.params.id, deletedDate: null }).select(fields);

        if (!item) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: item.id,
            n: item.name,
            to: item.topic,
            t: item.type,
            d: item.description,
            c: item.content,
            sd: item.scheduledDate,
            ti: item.time
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.edit = async (req, res) => {
    try {

        const currentItem = await Campaign.findOne({ id: req.params.id, deletedDate: null }).select('id').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        const existItem = await Campaign.countDocuments({ type : req.body.r, id : { '$ne' : currentItem.id }, orgId : req.user.orgId, deletedDate : null });
        if (existItem > 0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("UniqueRegNo", "Please enter another register number"));
        }
        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.to) {
            dataToUpdate['topic'] = req.body.to;
        }
        if (req.body.t) {
            dataToUpdate['type'] = req.body.t;
        }
        if (req.body.d) {
            dataToUpdate['description'] = req.body.d;
        }
        if (req.body.c) {
            dataToUpdate['content'] = req.body.c;
        }
        if (req.body.sd) {
            dataToUpdate['scheduledDate'] = req.body.sd;
        }
        if (req.body.ti) {
            dataToUpdate['time'] = req.body.ti;
        }

        const item = await Campaign.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteCampaign = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Campaign.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Item deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.linkUser = async (req, res) => {
    try {

        const campaignId = req.params.id;

        const campaign = await Campaign.findOne({ id: campaignId, deletedDate: null }).select('_id');
        const userIds = req.body.uid || '';
        const userIdArr = userIds.split(',');

        const { orgId, id: currentUserId } = req.user;

// Fetch existing users linked to this campaign
        const existingLinks = await CampaignUserLink.find({ campaignId, deletedDate: null }).select('userId orgMemberLinkId');

// Get arrays for processing
        const existingUserIds = existingLinks.map(link => link.orgMemberLinkId);
        const userIdsToInsert = userIdArr.filter(id => !existingUserIds.includes(id));
        const userIdsToDelete = existingUserIds.filter(id => !userIdArr.includes(id));

// Insert new users
        for (let userId of userIdsToInsert) {
            const orgMemLink = await OrganizationMemberLink.findOne({ id: userId, deletedDate: null }).select('_id id').populate('user', 'id _id');
            if (orgMemLink) {
                const newLink = new CampaignUserLink({
                    id: getUuid(),
                    orgId,
                    campaignId,
                    campaign: campaign._id,
                    orgMemberLink: orgMemLink._id,
                    orgMemberLinkId: orgMemLink.id,
                    userId: orgMemLink.user.get('id'),
                    user: orgMemLink.user.get('_id'),
                    createdBy: currentUserId
                });

                await newLink.save();
            }
        }

// Delete users not present in the new list
        await CampaignUserLink.updateMany(
            { campaign: campaign._id, orgMemberLinkId: { $in: userIdsToDelete }, deletedDate: null },
            { deletedDate: new Date(), deletedBy: currentUserId }
        );


        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Audience linked successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToLink", exception.message));
    }
}

exports.getAudience = async (req, res) => {
    try {

        const id = req.params.id;
        const { l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            orgId: req.user.orgId,
            campaignId: id,
            deletedDate: null
        };

        const fields = 'id';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            CampaignUserLink.find(query).select(fields).
                populate('user', 'firstName lastName email phoneNumber').
                populate('orgMemberLink', 'role').
            sort(order).limit(limit).skip(skip).exec(),
            CampaignUserLink.countDocuments(query).exec()
        ]);

        const result = await Promise.all(
            list.map(async ({ id, user, orgMemberLink }) => {
                return {
                    i: id,
                    n: user.get('firstName') + user.get('lastName'),
                    pn: user.get('phoneNumber')??null,
                    e: user.get('email')??null,
                    r: orgMemberLink.get('role')
                };
            })
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveItem", exception.message));
    }
};
