const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../../../modules/f12-node-user-app/utils/response-util');
const {Logger} = require('../../../../../modules/f12-node-user-app/utils/logger');
const Organization = require('../../../models/Organization');
const OrganizationMemberLink = require('../../../models/OrganizationMemberLink');
const User = require('../../../../f12-node-user-app/models/User');
const { addMember, checkUser, editMember, getOrgMemberRole, addMemberToAssociation} = require('../../../library/organization');
const { getFileUrl } = require("../../../../../modules/f12-node-user-app/utils/image-upload-service");
const {getJWTToken, generateToken, formatPhoneNumber} = require("../../../../../modules/f12-node-user-app/utils/token-util");
const {validatePassword} = require("../../../../f12-node-user-app/utils/database-util");
const AppInstallation = require("../../../../f12-node-user-app/models/AppInstallation");
const {sendMessage} = require("../../../../../modules/f12-node-user-app/utils/notification-util");
const Payment = require("../../../models/Payment");
const { getItem } = require("../../../../../modules/f12-node-user-app/utils/cache");
const logger = new Logger(process.env.LOG_LEVEL);

exports.verifySchool = async (req, res) => {
    try {

        const shortCode = req.query.sc;
        const organization = await Organization.findOne({ shortCode: shortCode, deletedDate: null }).select('id name reference');
        if (!organization) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        } else {
            const orgImageUrl = await getFileUrl(organization.id, 'ORGANIZATION_IMAGE');
            const result = {
                i: organization.id,
                r: organization.reference,
                oi: orgImageUrl??null,
                n: organization.name
            };
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        const loginId = req.user.id;
        const orgId = req.user.orgId;

        const userData = await User.findOne({ id: loginId }).select('id');
        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null };

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.name = new RegExp(searchString, 'i');
        }
        if (req.query.status) {
            const statusFilter = req.query.status;
            query.status = { '$eq': statusFilter };
        }
        query.user = { '$eq': userData._id };
        //query.orgId = { '$ne': orgId };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await OrganizationMemberLink.find(query).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await OrganizationMemberLink.countDocuments(query).exec();
        let responseData = [];
        for (let i = 0; i < list.length; i++) {
            let isEditable = false;
            const memRole = await getOrgMemberRole(req.user.orgId, userData._id);
            if (memRole === 'ADMIN') {
                isEditable = true;
            }
            if (list[i].orgId) {
                const orgData = await Organization.findOne({ id: list[i].orgId, deletedDate: null, status: 'ACTIVE' });
                if (orgData) {
                    responseData.push({
                        id: orgData?.id,
                        name: orgData?.name,
                        type: orgData.type?.split(',')??[],
                        description: orgData?.description,
                        regNo: orgData?.regNo,
                        status: orgData?.status,
                        createdDate: orgData?.createdDate,
                        isEditable: isEditable
                    });
                }
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseData, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.organizations = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null };

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.name = new RegExp(searchString, 'i');
        }
        if (req.query.status) {
            const statusFilter = req.query.status;
            query.status = { '$eq': statusFilter };
        }
        const type = req.query.type;
        if (type === 'mine') {
            const userData = await User.findOne({ id : req.user.id }).select('clubIds');
            const clubIds = userData.clubIds;
            query.id = { '$in' : clubIds };
        }

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await Organization.find(query).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Organization.countDocuments(query).exec();
        let responseData = [];
        for (let i = 0; i < list.length; i++) {
            const orgImageUrl = await getFileUrl(list[i].id, 'ORGANIZATION_IMAGE');
            responseData.push({
                id: list[i].id,
                name: list[i].name,
                orgImageUrl: orgImageUrl,
                type: list[i].type?.split(',')??[],
                regNo: list[i].regNo,
                membersCount: users.length??0,
                status: list[i].status,
                createdDate: list[i].createdDate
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

exports.getCelebrationList = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const type = req.query.type;
        const startMonth = req.query.startMonth;

        let query = {};
        let annQuery = {};
        if (type) {
            const dt = new Date();
            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
            let day = ("0" + dt.getDate()).slice(-2);
            const currentDate = month+'-'+day;
            const nextDay = new Date(currentDate);
            nextDay.setDate(new Date(currentDate).getDate() + 5);
            const nextDayMonth = ("0" + (new Date(nextDay).getMonth() + 1)).slice(-2)
            const nextDayVal = ("0" + new Date(nextDay).getDate()).slice(-2);
            const next = nextDayMonth+'-'+nextDayVal;
            query = {
                deletedDate: null,
                orgId: orgId,
                $and: [{'dobVal.date': {'$lte': next}}, {'dobVal.date': {'$gte': currentDate}}]

            };
            annQuery = {
                deletedDate: null,
                orgId: orgId,
                $and: [{'anniversaryVal.date': {'$lte': next}}, {'anniversaryVal.date': {'$gt': currentDate}}]
            };
        } else {
            const dt = new Date();
            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
            let day = ("0" + dt.getDate()).slice(-2) - 7;
            if (day.toString().length === 1) {
                day = '0'+day;
            }

            const currentDate = month+'-'+day;
            const nextDay = new Date(dt);
            nextDay.setDate(new Date(dt).getDate() + 30);
            const nextDayMonth = ("0" + (new Date(nextDay).getMonth() + 1)).slice(-2)
            const nextDayVal = ("0" + new Date(nextDay).getDate()).slice(-2);
            const next = nextDayMonth+'-'+nextDayVal;
            query = {
                deletedDate: null,
                orgId: orgId,
                $and: [{'dobVal.date': {'$lte': next}}, {'dobVal.date': {'$gte': currentDate}}]
            };
            annQuery = {
                deletedDate: null,
                orgId: orgId,
                $and: [{'anniversaryVal.date': {'$lte': next}}, {'anniversaryVal.date': {'$gte': currentDate}}]
            };
        }
        const list = await OrganizationMemberLink.find(query).populate('user').exec();
        const annList = await OrganizationMemberLink.find(annQuery).populate('user').exec();

        let resultArr = [];
        for (let i = 0; i < list.length; i++) {
            const dateVal = list[i].user.profile?.get('dob') ?? null;
            let name = list[i].user.profile?.get('firstName');
            const lastName = list[i].user.profile?.get('lastName');
            if (lastName) {
                name = name+' '+lastName;
            }

            if (dateVal) {
                const user = {
                    'id' : list[i].user.id,
                    'name': list[i].user.profile?.get('firstName'),
                    'lastName': list[i].user.profile?.get('lastName'),
                    'phone': list[i].user.phoneNumber,
                    'image': await getFileUrl(list[i].user.id, 'PROFILE_IMAGE'),
                    'date': dateVal
                }
                const dateMonth = dateVal.substring(5);
                const index = resultArr.findIndex(o => o.date === dateMonth);
                if (index !== -1) {
                    resultArr[index]['birthdays'].push(user);
                } else {
                    resultArr.push({
                        'date': dateMonth,
                        'birthdays': [user]
                    })
                }
            }
        }

        for (let i = 0; i < annList.length; i++) {
            const dateVal = annList[i].user.profile?.get('anniversary') ?? null;
            if (dateVal) {
                let name = annList[i].user.profile?.get('firstName');
                const lastName = annList[i].user.profile?.get('lastName');
                if (lastName) {
                    name = name+' '+lastName;
                }

                const user = {
                    'id' : annList[i].user.id,
                    'name': annList[i].user.profile?.get('firstName'),
                    'lastName': annList[i].user.profile?.get('lastName'),
                    'phone': annList[i].user.phoneNumber,
                    'image': await getFileUrl(annList[i].user.id, 'PROFILE_IMAGE'),
                    'date': dateVal
                }
                const dateMonth = dateVal.substring(5);
                const index = resultArr.findIndex(o => o.date === dateMonth);
                if (index !== -1) {
                    if (resultArr[index]['anniversaries']) {
                        resultArr[index]['anniversaries'].push(user);
                    } else {
                        resultArr[index]['anniversaries'] = [user];
                    }
                } else {
                    resultArr.push({
                        'date': dateMonth,
                        'anniversaries': [user]
                    })
                }
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resultArr, {

        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.calendarView = async (req, res) => {
    try {

        const loginId = req.user.id;
        const userData = await User.findOne({ id : loginId }).select('id');
        const orgId = req.user.orgId;
        const type = req.query.type;
        const startMonth = req.query.startMonth;

        let query = {};
        let annQuery = {};
            query = {
                deletedDate: null,
                'user._id': { '$ne' : userData._id },
                 orgId: orgId,
                'dobVal.month': startMonth
            };
            annQuery = {
                deletedDate: null,
                'user._id': { '$ne' : userData._id },
                 orgId: orgId,
                'anniversaryVal.month': startMonth
            };

        const list = await OrganizationMemberLink.find(query).populate('user').exec();
        const annList = await OrganizationMemberLink.find(annQuery).populate('user').exec();

        let resultArr = [];
        for (let i = 0; i < list.length; i++) {
            const dateVal = list[i].user.profile?.get('dob') ?? null;
            if (dateVal) {
                let name = list[i].user.profile?.get('firstName');
                const lastName = list[i].user.profile?.get('lastName');
                if (lastName) {
                    name = name+' '+lastName;
                }
                const user = {
                    'id' : list[i].user.id,
                    'name': list[i].user.profile?.get('firstName'),
                    'lastName': list[i].user.profile?.get('lastName'),
                    'image': await getFileUrl(list[i].user.id, 'PROFILE_IMAGE'),
                    'date': dateVal
                }
                const dateMonth = dateVal.substring(5);
                const index = resultArr.findIndex(o => o.date === dateMonth);
                if (index !== -1) {
                    resultArr[index]['birthdays'].push(user);
                } else {
                    resultArr.push({
                        'date': dateMonth,
                        'birthdays': [user]
                    })
                }
            }
        }

        for (let i = 0; i < annList.length; i++) {
            const dateVal = annList[i].user.profile?.get('anniversary') ?? null;
            if (dateVal) {
                let name = annList[i].user.profile?.get('firstName');
                const lastName = annList[i].user.profile?.get('lastName');
                if (lastName) {
                    name = name+' '+lastName;
                }
                const user = {
                    'id' : annList[i].user.id,
                    'name': annList[i].user.profile?.get('firstName'),
                    'lastName': annList[i].user.profile?.get('lastName'),
                    'image': await getFileUrl(annList[i].user.id, 'PROFILE_IMAGE'),
                    'date': dateVal
                }
                const dateMonth = dateVal.substring(5);
                const index = resultArr.findIndex(o => o.date === dateMonth);
                if (index !== -1) {
                    if (resultArr[index]['anniversaries']) {
                        resultArr[index]['anniversaries'].push(user);
                    } else {
                        resultArr[index]['anniversaries'] = [user];
                    }
                } else {
                    resultArr.push({
                        'date': dateMonth,
                        'anniversaries': [user]
                    })
                }
            }
        }
        const result = {
            celebration: resultArr
        };
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.orgMembers = async (req, res) => {
    try {

        let orgId = req.user.orgId;
        const clubId = req.query.clubId;
        if (clubId) {
            orgId = clubId;
        }

        let limit = 0, skip = 0, searchString = '', query = { orgId : orgId, status : 'ACTIVE' };

        const type = req.query.type;
        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.name = new RegExp(searchString, 'i');
        }
        if (req.query.status) {
            const statusFilter = req.query.status;
            query.status = {'$eq': statusFilter};
        }
        query.deletedDate = {'$eq': null};
        if (type !== 'all') {
            if (req.query.committee) {
                query.designation = {'$ne': 'S-Member'};
            } else {
                query.designation = {'$eq': 'S-Member'};
            }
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
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { designation : 1 };
        const list = await OrganizationMemberLink.find(query).populate('user').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await OrganizationMemberLink.countDocuments(query).exec();
        let responseData = [];
        const userData = await User.findOne({ id: req.user.id }).select('id');
        for (let i = 0; i < list.length; i++) {
            let isEditable = false;
            const memRole = await getOrgMemberRole(req.user.orgId, userData._id);
            if (memRole === 'ADMIN') {
                isEditable = true;
            }
            let isMyProfile = false;
            if (req.user.id === list[i].user?.get('id')) {
                isMyProfile = true;
            }
            let name = '';
            let profileImageUrl = '';
            if (list[i].user) {
                profileImageUrl = await getFileUrl(list[i].user?.id, 'PROFILE_IMAGE');
                name = list[i].user.profile?.get('firstName');
                const lastName = list[i].user.profile?.get('lastName');
                if (lastName) {
                    name = name + ' ' + lastName;
                }
            }
            responseData.push({
                id: list[i].id,
                userId: list[i].user?.get('id'),
                membershipNumber: list[i].membershipNumber??null,
                name: name,
                phoneNumber: list[i].user?.get('phoneNumber'),
                profileImageUrl: profileImageUrl,
                region: list[i].region,
                role: list[i].role,
                designation: list[i].designation,
                status: list[i].status,
                isEditable: isEditable,
                isMyProfile: isMyProfile,
                createdDate: list[i].createdDate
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

        const isLocal = process.env.IS_LOCAL_ENVIRONMENT;
        let baseUrl = '';
        if (isLocal) {
            baseUrl = 'http://'+req.get('host');
        } else {
            baseUrl = 'https://'+req.get('host');
        }
        const loginId = req.user.id;
        const user = await User.findOne({ id: loginId }).select('id');
        const organization = await Organization.findOne({ id: req.user.orgId, deletedDate: null });
        const membersCount = await OrganizationMemberLink.countDocuments({ orgId: req.user.orgId, deletedDate: null, status : 'ACTIVE' });
        if (!organization) {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        } else {
            let isEditable = false;
            const memRole = await getOrgMemberRole(req.user.orgId, user._id);
            if (memRole === 'ADMIN') {
                isEditable = true;
            }
            const orgImageUrl = await getFileUrl(organization.id, 'ORGANIZATION_IMAGE');
            const latestPayment = await Payment.findOne({ orgId : organization.id, deletedDate : null }).sort({ createdDate: -1 }).limit(1).select('balance').exec();
            const balance = latestPayment?.balance??null;
            let bal = '0.00';
            if (balance) {
                bal = Number(balance)
                bal = bal.toFixed(2);
            }
            const result = {
                id: organization.id,
                orgImageUrl: orgImageUrl??null,
                name: organization.name,
                description: organization.description,
                regDate: organization.regDate,
                regNo: organization.regNo,
                link: organization.link,
                type: organization.type?.split(',')??[],
                website: organization.website,
                commissionAmount: organization.commissionAmount,
                facebook: organization.facebook,
                instagram: organization.instagram,
                status: organization.status,
                address1: organization.address1??null,
                street: organization.street??null,
                country: organization.country??null,
                state: organization.state??null,
                city: organization.city??null,
                pin: organization.pin??null,
                threads: organization.threads??null,
                twitter: organization.twitter??null,
                whatsAppUrl: organization.whatsAppUrl??null,
                youTube: organization.youTube??null,
                createdBy: organization.get('createdBy'),
                createdDate: organization.get('createdDate'),
                lastUpdatedDate: organization.get('lastUpdatedDate'),
                lastUpdatedBy: organization.get('lastUpdatedBy'),
                isEditable: isEditable,
                membershipCount: users.length,
                memberCount: membersCount,
                balance: bal,
                baseUrl: baseUrl
            };
            logger.debug("Association retrieved from datastore");
            const notification = {
                'title': 'View Organization',
                'body': 'View your organization!!'
            };
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const currentItem = await Organization.findOne({ id: req.user.orgId, deletedDate: null }).select('id').exec();
        if (!currentItem) {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
        if (req.body.regNo) {
            if (await Organization.findOne({regNo: req.body.regNo, deletedDate: null, id: {'$ne': req.user.orgId}})) {
                logger.info("Already exist");
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRegNumber", "Association with the same registration number already exists"));
            }
        }
        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.name) {
            dataToUpdate['name'] = req.body.name;
        }
        if (req.body.description) {
            dataToUpdate['description'] = req.body.description;
        }
        if (req.body.regNo !== currentItem.regNo ) {
            dataToUpdate['regNo'] = req.body.regNo;
        }
        if (req.body.regDate) {
            dataToUpdate['regDate'] = req.body.regDate;
        }
        if (req.body.link) {
            dataToUpdate['link'] = req.body.link;
        }
        if (req.body.facebook !== undefined) {
            dataToUpdate['facebook'] = req.body.facebook;
        }
        if (req.body.website !== undefined) {
            dataToUpdate['website'] = req.body.website;
        }
        if (req.body.instagram !== undefined) {
            dataToUpdate['instagram'] = req.body.instagram;
        }
        if (req.body.address1) {
            dataToUpdate['address1'] = req.body.address1;
        }
        if (req.body.street) {
            dataToUpdate['street'] = req.body.street;
        }
        if (req.body.country) {
            dataToUpdate['country'] = req.body.country;
        }
        if (req.body.state) {
            dataToUpdate['state'] = req.body.state;
        }
        if (req.body.city) {
            dataToUpdate['city'] = req.body.city;
        }
        if (req.body.pin) {
            dataToUpdate['pin'] = req.body.pin;
        }
        if (req.body.threads) {
            dataToUpdate['threads'] = req.body.threads;
        }
        if (req.body.twitter) {
            dataToUpdate['twitter'] = req.body.twitter;
        }
        if (req.body.whatsAppUrl) {
            dataToUpdate['whatsAppUrl'] = req.body.whatsAppUrl;
        }
        if (req.body.youTube) {
            dataToUpdate['youTube'] = req.body.youTube;
        }
        const organization = await Organization.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (organization) {
            logger.debug("Association updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: organization.id,
                name: organization.name,
                description: organization.description,
                regNo: organization.regNo,
                regDate: organization.regDate,
                link: organization.link,
                facebook: organization.facebook??null,
                website: organization.website??null,
                instagram: organization.instagram??null,
                address1: organization.address1??null,
                street: organization.street??null,
                country: organization.country??null,
                state: organization.state??null,
                city: organization.city??null,
                pin: organization.pin??null,
                threads: organization.threads??null,
                twitter: organization.twitter??null,
                whatsAppUrl: organization.whatsAppUrl??null,
                youTube: organization.youTube??null,
                status: organization.status??null,
                createdDate: organization.createdDate,
                createdBy: organization.createdBy,
                lastUpdatedDate: organization.lastUpdatedDate,
                lastUpdatedBy: organization.lastUpdatedBy
            }));
        } else {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.addMember = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const orgData = await Organization.findOne({ id : orgId, deletedDate : null }).select('name memberCount');
        const result = await addMember(orgId, req.body.phoneNumber, req.body.firstName, req.user.id, req.body.role, req.body.region, req.body.designation, req.body.lastName, req.body.membershipNumber, req.body.additionalMembership);

        const userId = result.userId;
        const memberLinkId = result.memberLinkId;
        const isExist = result.exist;

        if (result) {
            const member = await User.findOne({ id: userId }).select('id profile');
            const memberFirstName = req.body.firstName;
            const memberLastName = req.body.lastName;
            let memberName = memberFirstName;
            if (memberLastName) {
                memberName = memberFirstName+' '+memberLastName;
            }
            const phone = await formatPhoneNumber(req.body.phoneNumber);
            const playStore = process.env.PLAY_STORE;
            const appStore = process.env.APP_STORE;
            const isOrgSpecific = process.env.IS_ORG_SPECIFIC;
            let orgName = process.env.ORG_NAME;
            if (isOrgSpecific) {
                orgName = orgData.name;
            }
            const message = `Hi ${memberName},%0a`+ ' You are added as a member at '+ orgName + ' %0a%0a'+
            '%0a⬇️Download *'+orgName+'* App and login with your Registered WhatsApp Mobile number !! You will get OTP on WhatsApp%0a%0a' +
            'Google Play store: '+playStore+'%0a%0a'+
            'Apple store: '+appStore+'%0a%0a';
            let whatsAppPhone = await formatPhoneNumber(req.body.phoneNumber);
            whatsAppPhone = whatsAppPhone.slice(1);
            if (!isExist) {
                await sendMessage(whatsAppPhone, message);
            }
            const membershipType = req.body.membershipType??'Individual';
            let membershipAmount = 0;
            if (membershipType) {
                if (membershipType === 'Individual') {
                    membershipAmount = process.env.INDIVIDUAL_AMOUNT;
                } else {
                    membershipAmount = process.env.FAMILY_AMOUNT;
                }
            }
            const profileToUpdate = {
                firstName: req.body.firstName ? req.body.firstName : member.profile?.get('firstName'),
                lastName: req.body.lastName ? req.body.lastName : member.profile?.get('lastName'),
                membershipType: membershipType,
                membershipAmount: membershipAmount.toString(),
                gender: req.body.gender,
                dob: req.body.dob,
                latitude: req.body.latitude,
                longitude: req.body.longitude,
                street: req.body.street,
                district: req.body.district,
                address1: req.body.address1,
                state: req.body.state,
                country: req.body.country,
                countryCode: req.body.countryCode,
                pin: req.body.pin,
                anniversary: req.body.anniversary,
                bloodGroup: req.body.bloodGroup,
            }
            await User.findOneAndUpdate({id: userId}, {
                $set: {
                    profile: profileToUpdate
                }
            }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();

            let dobVal = {};
            let anniversaryVal = {};
            if (req.body.dob) {
                const year = new Date(req.body.dob).getFullYear();
                const month = ("0" + (new Date(req.body.dob).getMonth() + 1)).slice(-2)
                const day = ("0" + new Date(req.body.dob).getDate()).slice(-2);
                dobVal = {
                    year: year,
                    month: month,
                    day: day,
                    date: month+'-'+day
                }
            }

            if (req.body.anniversary) {
                const annYear = new Date(req.body.anniversary).getFullYear();
                const annMonth = ("0" + (new Date(req.body.anniversary).getMonth() + 1)).slice(-2)
                const annDay = ("0" + new Date(req.body.anniversary).getDate()).slice(-2);
                anniversaryVal = {
                    year: annYear,
                    month: annMonth,
                    day: annDay,
                    date: annMonth+'-'+annDay
                }
            }

            await OrganizationMemberLink.findOneAndUpdate({ id: memberLinkId }, {$set: { dobVal : dobVal, anniversaryVal : anniversaryVal }}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();

            const memberCount = orgData.memberCount;
            const updatedMemberCount = parseInt(memberCount) + 1;
            await Organization.findOneAndUpdate({ id : orgId, deletedDate : null }, { $set : { memberCount : updatedMemberCount }});
        }
        if (isExist) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("AlreadyExists", "School member already exists"));
        } else {
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.editMember = async (req, res) => {
    try {

        const memberLinkId = req.params.memberId;
        const result = await editMember(memberLinkId, req.user.id, req.body.role, req.body.region, req.body.designation, req.body.additionalMembership, req.body.membershipNumber);

        const existOrgLink = await OrganizationMemberLink.findOne({ id: memberLinkId, deletedDate : null }).populate('user');
        const currentUser = existOrgLink.user;
        const membershipType = req.body.membershipType
        let membershipAmount = currentUser.profile.get('membershipAmount');
            if (membershipType === 'Individual') {
                membershipAmount = process.env.INDIVIDUAL_AMOUNT;
            } else {
                membershipAmount = process.env.FAMILY_AMOUNT;
            }

        const profileToUpdate = {
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            gender: req.body.gender,
            dob: req.body.dob,
            latitude: req.body.latitude,
            longitude: req.body.longitude,
            street: req.body.street,
            district: req.body.district,
            address1: req.body.address1,
            address2: req.body.address2,
            city: req.body.city,
            state: req.body.state,
            country: req.body.country,
            pin: req.body.pin,
            anniversary: req.body.anniversary,
            membershipType: req.body.membershipType,
            bloodGroup: req.body.bloodGroup
        }
        if (membershipAmount) {
            profileToUpdate.membershipAmount = membershipAmount;
        }
        const phoneNumber = await formatPhoneNumber(req.body.phoneNumber);
        await User.findOneAndUpdate({ id: currentUser.id }, {$set: { profile: profileToUpdate, email : profileToUpdate.email,  phoneNumber : phoneNumber }}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        let dobVal = {};
        let anniversaryVal = {};
        if (req.body.dob) {
            const year = new Date(req.body.dob).getFullYear();
            const month = ("0" + (new Date(req.body.dob).getMonth() + 1)).slice(-2)
            const day = ("0" + new Date(req.body.dob).getDate()).slice(-2);
            dobVal = {
                year: year,
                month: month,
                day: day,
                date: month+'-'+day
            }
        }

        if (req.body.anniversary) {
            const annYear = new Date(req.body.anniversary).getFullYear();
            const annMonth = ("0" + (new Date(req.body.anniversary).getMonth() + 1)).slice(-2)
            const annDay = ("0" + new Date(req.body.anniversary).getDate()).slice(-2);
            anniversaryVal = {
                year: annYear,
                month: annMonth,
                day: annDay,
                date: annMonth+'-'+annDay
            }
        }

        await OrganizationMemberLink.findOneAndUpdate({ id: existOrgLink.id }, {$set: { dobVal : dobVal, anniversaryVal : anniversaryVal }}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.checkUser = async (req, res) => {
    try {

        const result = await checkUser(req.query.phoneNumber);
        if (result) {
            logger.debug("User found in datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

        } else {
            logger.error("User not found in datastore");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", 'User not found'));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UserNotFound", exception.message));
    }
}

exports.hasUserInOrg = async (req, res) => {
    try {

        const orgId = req.user.orgId??'';
        const result = await checkUser(req.query.phoneNumber);
        if (result?.id) {
            const user = await User.findOne({ id : result.id, deletedDate : null }).select('id');
            let orgLink = await OrganizationMemberLink.findOne({ user : user._id, deletedDate : null }).select('id orgId');
            if (orgId) {
                 orgLink = await OrganizationMemberLink.findOne({ orgId : orgId, user : user._id, deletedDate : null }).select('id orgId');
            }
            if (orgLink){
                result.isExist = true;
                result.orgId = orgLink.orgId;
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
            } else {
                result.isExist = false;
                result.orgId = null;
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
            }
        } else {
            logger.error("User not found in datastore");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", 'User not found'));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UserNotFound", exception.message));
    }
}

exports.switchOrganization = async (req, res) => {
    try {

        const userId = req.user.id;
        const user = await User.findOne({ id: userId }).select('_id id roles').exec();
        const authHeader = req.header('authorization');
        const jwtToken = await getJWTToken(authHeader);
        const deviceId = jwtToken.device??'';
        const token = await generateToken({ user: { orgId: req.params.id, id: user.id, roles: user.roles }, device : deviceId });

        const result = await User.findOneAndUpdate({ id: userId }, { $set: { currentToken: token } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: user._id, deletedDate : null }, { $set : { currentToken : token }})

        if (result) {
            const orgId = req.params.id;
            const orgMemberData = await OrganizationMemberLink.findOne({ orgId: orgId, user: user._id, deletedDate : null }).select('id role designation');

            logger.debug("User found in datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Association Switched Successfully",
                token,
                id: user.id,
                orgId: orgId,
                orgRole: orgMemberData.role,
                roles: user.roles,
                appInstallations: user.appInstallations
            }));

        } else {
            logger.error("User not found in datastore");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", 'User not found'));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UserNotFound", exception.message));
    }
}

exports.viewMember = async (req, res) => {
    try {

        const organizationMember = await OrganizationMemberLink.findOne({ id: req.params.memberId, deletedDate: null }).populate('user');
        if (!organizationMember) {
            logger.info("Unable to fetch valid association member");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationMemberNotRetrieved", "Association member could not be fetched"));
        } else {
            const result = {
                id: organizationMember.id,
                user: organizationMember.user,
                role: organizationMember.role,
                region: organizationMember.region,
                designation: organizationMember.designation,
                createdBy: organizationMember.get('createdBy'),
                createdDate: organizationMember.get('createdDate'),
                lastUpdatedDate: organizationMember.get('lastUpdatedDate'),
                lastUpdatedBy: organizationMember.get('lastUpdatedBy')
            };
            logger.debug("Association member retrieved from datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.getSelfProfile = async (req, res) => {
    try {

        const user = await User.findOne({id: req.user.id});
        if (user && user.profile) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            logger.debug("Valid user found in datastore");
            const orgId = req.user.orgId;
            const orgData = await Organization.findOne({ id: orgId, deletedDate : null});
            const orgMemberData = await OrganizationMemberLink.findOne({ orgId: orgId, user: user._id, deletedDate : null }).select('id role designation');
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: user.get('id'),
                roles: [orgMemberData.role],
                firstName: user.profile.get('firstName'),
                lastName: user.profile.get('lastName'),
                email: user.profile.get('email'),
                phoneNumber: user.phoneNumber,
                country: user.profile.get('country'),
                countryCode: user.profile.get('countryCode'),
                profileImageUrl: profileImageUrl,
                hasNotifications: user.hasNotifications??false,
                organization : orgData.name,
                orgRole : orgMemberData.role,
                orgDesignation : orgMemberData.designation
            }));
        } else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({}))
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.deleteMember = async (req, res) => {
    try {

        const memberData = await OrganizationMemberLink.findOne({ id : req.params.id, deletedDate : null }).select('id createdBy').populate('user');
        const user = memberData?.user.get('id');
        if (user === req.user.id) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("YouCan'tDelete", "You can't delete"));
        }

        const dataToUpdate = {
            deletedDate: new Date(),
            deletedBy: req.user.id
        }
        const updatedOrganizationMember = await OrganizationMemberLink.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (updatedOrganizationMember) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Association Member deleted successfully"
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

exports.addOrgDetails = async (req, res) => {
    try {

        if (!req.body.name || !req.body.mobile) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidData", "Name and mobile required"));
        }

        const phone = await formatPhoneNumber('+91-8590301152');
        const message = `Association Request`+'%0a'+
            'Name : ' + req.body.name +'%0a'+
            'Reg No : ' + req.body.regNo+'%0a'+
            'Contact Name : ' + req.body.contactName+'%0a'+
            'Mobile : ' + req.body.mobile;
        let whatsAppPhone = await formatPhoneNumber('+91-8590301152');
        whatsAppPhone = whatsAppPhone.slice(1);
        await sendMessage(whatsAppPhone, message);

        const userPhone = await formatPhoneNumber(req.body.mobile);

        const userMessage = `Hi ${req.body.contactName}, `+'%0a'+
            'We’ve received the association registration request you have submitted.%0a'+
            'Name : ' +req.body.name+'%0a'+
            'Reg No : ' + req.body.regNo+'%0a'+
            'We will process the request and get back to you soon.Thank you.'

        let userWhatsAppPhone = await formatPhoneNumber(req.body.mobile);
        userWhatsAppPhone = userWhatsAppPhone.slice(1);
        await sendMessage(userWhatsAppPhone, userMessage);
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Association data submitted successfully. We will contact you at the earliest."
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.dashboardView = async (req, res) => {

    try {

        const userData = await User.findOne({ id: req.user.id }).select('id profile phoneNumber');
        const orgData = await Organization.findOne({ id: req.user.orgId }).select('id name module');
        const orgMemberData = await OrganizationMemberLink.findOne({ orgId : req.user.orgId, user : userData._id, deletedDate : null }).select('designation membershipNumber additionalMembership role');
        let additionalMembership = [];
        if (orgMemberData.additionalMembership) {
            additionalMembership = orgMemberData?.additionalMembership.split(',');
        }
        
        const memberPeriod = await OrganizationMemberPeriod.findOne({
            orgId: req.user.orgId,
            deletedDate: null,
            isActive: true,
            'users.id': userData.id
        }).select('id users').select('users');
        let paidAmount = null;
        if (memberPeriod) {
            const data = memberPeriod.users;
            Object.entries(data).forEach(([key, value]) => {
                if (value.id === userData.id) {
                    paidAmount = value.paidAmount.toString();
                }
            });
        }

        const dt = new Date();
        let month = ("0" + (dt.getMonth() + 1)).slice(-2)
        let day = ("0" + dt.getDate()).slice(-2);
        const currentDate = month+'-'+day;
        const year = dt.getFullYear();
        const currentDateVal = year+'-'+month+'-'+day;
        const upcomingBirthdays = await OrganizationMemberLink.find(
            {
                deletedDate: null,
                'user._id': { '$ne' : userData._id },
                orgId: req.user.orgId,
                'dobVal.date': { '$eq' : currentDate }
            }
        ).populate('user').limit(4);
        let bdayArr = [];
        for (let i = 0; i < upcomingBirthdays.length; i++) {
            bdayArr.push({
                id: upcomingBirthdays[i].user.id,
                name: upcomingBirthdays[i].user.profile.get('firstName'),
                lastName: upcomingBirthdays[i].user.profile.get('lastName'),
                date: upcomingBirthdays[i].user.profile.get('dob'),
                image: await getFileUrl(upcomingBirthdays[i].user.id, 'PROFILE_IMAGE')
            });
        }

        const upcomingAnniversaryArr = await OrganizationMemberLink.find(
            {
                deletedDate: null,
                'user._id': { '$ne' : userData._id },
                orgId: req.user.orgId,
                'anniversaryVal.date': { '$eq' : currentDate }
            }
        ).populate('user').limit(4);
        let anniversaryArr = [];
        for (let i = 0; i < upcomingAnniversaryArr.length; i++) {
            anniversaryArr.push({
                id: upcomingAnniversaryArr[i].user.id,
                name: upcomingAnniversaryArr[i].user.profile.get('firstName'),
                lastName: upcomingAnniversaryArr[i].user.profile.get('lastName'),
                date: upcomingAnniversaryArr[i].user.profile.get('anniversary'),
                image: await getFileUrl(upcomingAnniversaryArr[i].user.id, 'PROFILE_IMAGE')
            });
        }
        const orgImageUrl = await getFileUrl(req.user.orgId, 'ORGANIZATION_IMAGE');
        const profileImageUrl = await getFileUrl(req.user.id, 'PROFILE_IMAGE');
        let name = userData.profile?.get('firstName');
        const lastName = userData.profile?.get('lastName');
        if (lastName) {
            name = name+' '+lastName;
        }
        const user = await User.findOne({ id : req.user.id, roles : { '$in' : 'DISTRICT_USER' }}).select('id');
        let isDistrictUser = false;
        if (user) {
            isDistrictUser = true;
        }
        //Get Advertisement list
        const adverts = {
            'POPUP' : [
                /*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ],
            'POSITION1' : [
               /* {
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '3',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ],
            'POSITION2' : [
                /* {
                     'title' : '1',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : '',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '2',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : '',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 }*/
            ],
            'POSITION3' : [
                /* {
                     'title' : '1',
                     'startdate' : '2023-09-29',
                     'enddate' : '2023-11-29',
                     'url' : '',
                     'advertimgurl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '2',
                     'startdate' : '2023-09-29',
                     'enddate' : '2023-11-29',
                     'url' : '',
                     'advertimgurl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 }*/
            ],
            'POSITION4' : [
                /*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/Free%20Vector%20_%20Modern%20style%20big%20sale%20banner%20template.jpeg'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ],
            'POSITION5' : [
                /*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ],
            'POSITION6' : [
                /*{
                    'title' : '1',
                    'startDate' : '2023-09-11',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ],
            'POSITION7' : [
                /*{
                    'title' : '1',
                    'startDate' : '2023-09-14',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*/
            ]
        }
        const result = {
            advertisements: await getItem('advert')??adverts,
            orgName: orgData.name,
            orgId: orgData.id,
            module: orgData.module,
            id: userData.id,
            orgImageUrl: orgImageUrl,
            profileImageUrl: profileImageUrl,
            membershipType: userData.profile.get('membershipType')??null,
            name: name,
            phoneNumber: userData.phoneNumber,
            designation: orgMemberData?.designation??null,
            role: orgMemberData?.role??null,
            membershipNumber: orgMemberData?.membershipNumber??null,
            additionalMembership: additionalMembership??[],
            membershipAmount: userData.profile.get('membershipAmount')??null,
            paidAmount: paidAmount??null,
            bdayList: bdayArr,
            bdayCount: bdayArr.length,
            anniversaryList: anniversaryArr,
            anniversaryCount: anniversaryArr.length,
            isDistrictUser: isDistrictUser,
            orgRole : orgMemberData?.role??null,
        };
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("DataNotRetrieved", exception.message));
    }
}

exports.getDesignationList = async (req, res) => {
    try {

        const responseData = [
            "A-President",
            "B-Secretary",
            "C-Treasurer",
            "D-Immediate Past president",
            "E-1 Vice President",
            "F-2nd Vice President",
            "G-3rd Vice President",
            "H-Auditor",
            "I-Membership Coordinator",
            "J-Projects and Programmes coordinator",
            "K-Editor Newsletter",
            "L-IT coordinator",
            "M-Safety Officer",
            "N-Men's PRO",
            "O-Women's PRO",
            "P-Motivational Coordinators",
            "S-Member"
        ];
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseData, {
            totalItems: responseData.length
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.loginAppUser = async (req, res) => {
    try {

        if (!req.body.email || !req.body.password) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        const user = await User.findOne({ email: req.body.email, deletedDate : null, roles: { $in: ['ORGANIZATION_ADMIN', 'ORGANIZATION_STAFF', 'USER'] }, isActive: true }).exec();
        if (user) {
            logger.debug("Valid user found in datastore");
            let passwordValidity = await validatePassword(req.body.password, user.password);
            if (!passwordValidity) {
                logger.info("Password mismatch");
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Invalid username/password"));
            }

            //Get organization data
            const orgMemberLink = await OrganizationMemberLink.findOne({ user : user._id, deletedDate: null }).select('orgId');
            const orgId = orgMemberLink.orgId??null;
            if (!orgId) {
                logger.info("No Organization");
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("NoAssociation", "You have no association"));
            }

            const updatedUser = await User.findOneAndUpdate({ id: user.id }, { $set: { isLoggedIn: true, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');

            // Regenerating token for future use
            const token = await generateToken({ user: { orgId: orgId, id: updatedUser.id, roles: updatedUser.roles } });

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Login Successful",
                token,
                user: {
                    id: user.id,
                    firstName: user.profile?.get('firstName'),
                    lastName: user.profile?.get('lastName'),
                    email: user.email,
                    roles: user.roles,
                    profileImageUrl: profileImageUrl,
                    organizationId: orgId
                }
            }));
        }
        else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("LoginUnsuccessful", "User could not be validated"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}
