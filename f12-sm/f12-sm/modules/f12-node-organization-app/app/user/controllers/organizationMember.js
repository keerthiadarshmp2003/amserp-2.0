const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../../f12-node-user-app/utils/logger');
const { getUuid } = require('../../../../f12-node-user-app/utils/database-util');
const { getOrgMemberRole, addMemberToAssociation } = require("../../../library/organization");
const User = require("../../../../f12-node-user-app/models/User");
const {getFileUrl} = require("../../../../f12-node-user-app/utils/image-upload-service");
const {formatPhoneNumber} = require("../../../../f12-node-user-app/utils/token-util");
const {sendMessage, sendGroupMessage} = require("../../../../f12-node-user-app/utils/notification-util");
const Organization = require("../../../models/Organization");
const Notification = require("../../../models/Notification");
const {checkUser} = require("../../../library/organization");
const OrganizationMemberLink = require("../../../models/OrganizationMemberLink");

const logger = new Logger(process.env.LOG_LEVEL);

exports.addDirectMember = async (req, res) => {
    try {

        const organizationId = req.user.orgId;
        const result = await addMemberToAssociation(organizationId, req.body.phoneNumber, req.body.firstName, req.user.id);
        const organization = await Organization.findOne({ id: organizationId }).select('id name');

        const user = await User.findOne({ id: req.user.id }).select('id profile');
        const firstName = user.profile.get('firstName')??'';
        let name = firstName;
        const playStore = process.env.PLAY_STORE;
        const appStore = process.env.APP_STORE;
        const phone = await formatPhoneNumber(req.body.phoneNumber);
        const isOrgSpecific = process.env.IS_ORG_SPECIFIC;
        let orgName = process.env.ORG_NAME;
        if (isOrgSpecific) {
            orgName = organization.name;
        }
        const message = `Hi ${name},%0aYou have been added as an umpire to the association - `+ orgName +' by '+name+
            '⬇️Download *'+orgName+'* app !! %0a' +
            'Google Play store: '+playStore+'%0a%0a'+
            'Apple store: '+appStore+'%0a%0a';
        let whatsAppPhone = await formatPhoneNumber(req.body.phoneNumber);
        whatsAppPhone = whatsAppPhone.slice(1);
        await sendMessage(whatsAppPhone, message);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewUmpire", exception.message));
    }
}

exports.getMembers = async (req, res) => {
    try {

        const organizationId = req.user.orgId;
        let limit = 0, skip = 0, searchString = '', query = { orgId : organizationId };

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.phoneNumber = new RegExp(searchString, 'i');
        }
        let userQuery = {};
        if (req.query.additionalFilter) {
            const objectToParse = JSON.parse(req.query.additionalFilter);
            for (var key in objectToParse) {
                if (objectToParse.hasOwnProperty(key)) {
                    userQuery[`${key}`] = new RegExp(objectToParse[key], 'i');
                    const userList = await User.find( userQuery).limit(limit).skip(skip).select('id profile').exec();
                    const userIds = userList.map(item => item._id);
                    query.user = { '$in' : userIds };
                }
            }
        }
        query.deletedDate = {'$eq': null};

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { isPaid: 1, createdDate : 1 };
        const list = await OrganizationMembership.find(query).sort(order).limit(limit).skip(skip).select('id isPaid fee membershipNumber note').populate('user').exec();
        const totalItems = await OrganizationMembership.countDocuments(query).exec();
        let responseList = [];
        for (let i = 0; i < list.length; i++) {
            const userId = list[i].user.id;
            const firstName = list[i].user.profile.get('firstName');
            const lastName = list[i].user.profile.get('lastName');
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            const profileImageUrl = await getFileUrl(list[i].user.id, 'PROFILE_IMAGE');
            const userData = {
                id: userId,
                name: name,
                profileImageUrl: profileImageUrl,
                phoneNumber: list[i].user.get('phoneNumber'),
                roles: list[i].user.get('roles')
            };
            responseList.push({
                id: list[i].id,
                user: userData,
                fee: list[i].fee??null,
                isPaid: list[i].isPaid??false,
                note: list[i].note??null,
                membershipNumber: list[i].membershipNumber??null,
            });
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseList, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveTournament", exception.message));
    }
}

exports.markAsPaid = async (req, res) => {
    try {

        const linkId = req.params.id;

        let dataToUpdate = {};
        dataToUpdate = {
            receivedBy: req.user.id,
            receivedTime: new Date(),
            isPaid : true,
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id,
        }

        await OrganizationMembership.findOneAndUpdate({ id: linkId }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: 'Payment processed successfully',
            id: linkId
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.membershipEdit = async (req, res) => {
    try {

        const linkId = req.params.id;

        let dataToUpdate = {};
        dataToUpdate = {
            membershipNumber: req.body.membershipNumber,
            note: req.body.note,
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id,
        }

        await OrganizationMembership.findOneAndUpdate({ id: linkId }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: 'Membership updated successfully',
            id: linkId
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.membershipDelete = async (req, res) => {
    try {

        const memberData = await OrganizationMembership.findOne({ id : req.params.id, deletedDate : null }).select('id createdBy').populate('user');

        const dataToUpdate = {
            deletedDate: new Date(),
            deletedBy: req.user.id
        }
        const updatedOrganizationMembership = await OrganizationMembership.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (updatedOrganizationMembership) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Membership unlinked successfully"
            }));
        } else {
            logger.info("Unable to fetch valid member");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("MemberNotRetrieved", "Member does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("MemberNotRetrieved", exception.message));
    }
}

exports.checkUserOrg = async (req, res) => {
    try {

        const orgId = req.query.orgId;
        const result = await checkUser(req.query.phoneNumber);
        if (result) {
            //Check organization member
            let orgMemLink = {};
            if (orgId) {
                orgMemLink = await OrganizationMemberLink.findOne({ orgId : orgId, user : result.userId, deletedDate : null }).select('id');
            } else {
                orgMemLink = await OrganizationMemberLink.findOne({
                    user: result.userId,
                    deletedDate: null
                }).select('id');
            }
            const resultArr = {
                id : result.id,
                name : result.name,
                phoneNumber : result.phoneNumber
            }
            if (orgMemLink) {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resultArr));
            } else {
                return res.status(RESPONSE_CODES.OK).json({
                    success: true,
                    data: {
                        message : 'User not found'
                    }
                });
            }
        } else {
            return res.status(RESPONSE_CODES.OK).json({
                success: true,
                message : 'User not found'
            });
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UserNotFound", exception.message));
    }
}
