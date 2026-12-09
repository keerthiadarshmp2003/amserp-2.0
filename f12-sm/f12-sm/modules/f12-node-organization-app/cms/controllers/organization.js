const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../../modules/f12-node-user-app/utils/response-util');
const {Logger} = require('../../../../modules/f12-node-user-app/utils/logger');
const Organization = require('../../models/Organization');
const OrganizationMemberLink = require('../../models/OrganizationMemberLink');
const User = require('../../../f12-node-user-app/models/User');
const { getUuid, createPassword} = require('../../../../modules/f12-node-user-app/utils/database-util');
const { addMember, checkUser, saveUser, editMember, makeid } = require('../../library/organization');
const {getFileUrl} = require("../../../../modules/f12-node-user-app/utils/image-upload-service");
const {formatPhoneNumber} = require("../../../../modules/f12-node-user-app/utils/token-util");
const {sendMessage} = require("../../../../modules/f12-node-user-app/utils/notification-util");
const logger = new Logger(process.env.LOG_LEVEL);
const express = require("express");
const {getJWTToken, generateToken} = require("../../../../modules/f12-node-user-app/utils/token-util");
const AppInstallation = require("../../../f12-node-user-app/models/AppInstallation");
const Role = require("../../../f12-node-user-app/models/Role");

exports.addOrganization = async (req, res) => {
    try {

        if (!req.body.pn || !req.body.fn) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUser", "Admin user required"));
        }
        if(req.body.sc) {
            const orgCount = await Organization.countDocuments({ shortCode: req.body.sc.toLowerCase(), deletedDate: null });
            if (orgCount) {
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UniqueShortCode", "Association with the same short code already exists"));
            }
        }
        const password = Math.random().toString(36).slice(-6);
        const hashedPassword = await createPassword(password);
        let userData = await User.findOne({ phoneNumber: await formatPhoneNumber(req.body.pn) }).select('id').exec();
        if (!userData) {
            userData = await saveUser(req.body.pn, req.body.fn, 'USER', req.user.id, hashedPassword, req.body.e);
        }
        const shortCode = req.body.sc?.toLowerCase();
        const organizationReq = new Organization({
            id: getUuid(),
            name: req.body.n,
            description: req.body.d,
            phone: req.body.ph,
            module: req.body.m,
            email: req.body.e,
            regNo: req.body.r,
            timezone: req.body.tz,
            regDate: req.body.rd,
            code: req.body.c,
            facebook: req.body.f,
            twitter: req.body.t,
            youtube: req.body.y,
            instagram: req.body.in,
            website: req.body.w,
            shortCode: shortCode,
            address: req.body.a??null,
            street: req.body.s,
            country: req.body.co,
            state: req.body.st,
            city: req.body.c,
            pin: req.body.p,
            status: 'ACTIVE',
            lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedDate: null,
            createdBy: req.user.id
        });
        const savedOrganization = await organizationReq.save();

        let orgLink = await OrganizationMemberLink.findOne({
            orgId: savedOrganization.id,
            user: userData._id,
            deletedDate : null
        }).select('id role').exec();
        const roleVal = req.body.ro??null;
        const roles = await Role.findOne({ reference : roleVal, deletedDate : null }).select('id reference');
        const roleRef = roles?.reference??roleVal;
        const roleIds = roles?.id;
        if (!orgLink) {
            const orgLinkReq = new OrganizationMemberLink({
                id: getUuid(),
                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                createdBy: req.user.id,
                role: [roleRef]??['ADMIN'],
                roleId: [roleIds],
                uId: makeid(6),
                orgId: savedOrganization.id,
                user: userData._id,
                status: 'ACTIVE'
            });
            await orgLinkReq.save();
        } else {
            const roles = orgLink.role;
            const roleIds = orgLink.roleId;
            if (roleVal) {
                if (roles.indexOf(roleVal) === -1) {
                    const roleArr = await Role.findOne({ reference : roleVal, deletedDate : null }).select('id');
                    const roleId = roleArr?.id??0;
                    roles.push(roleVal);
                    roleIds.push(roleId);
                    await OrganizationMemberLink.findOneAndUpdate({id: orgLink.id}, {$set: {role : roles, roleId : roleIds}}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }
            } else {
                if (roles.indexOf('ADMIN') === -1) {
                    roles.push('ADMIN');
                    const roleArr = await Role.findOne({ reference : 'ADMIN', deletedDate : null }).select('id');
                    const roleIds = roleArr?.id??0;
                    await OrganizationMemberLink.findOneAndUpdate({id: orgLink.id}, {$set: {role: roles, roleId : roleIds}}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }
            }
        }

        const userVal = await User.findOne({ id : userData.id });
        const firstName = userVal.firstName;
        const lastName = userVal.lastName;
        let user = firstName;
        if (lastName) {
            user = firstName+' '+lastName;
        }
        const loginId = req.user.id;
        const loginUserData = await User.findOne({ id : loginId }).select('id firstName lastName');
        const loginFirstName = loginUserData.firstName;
        const loginLastName = loginUserData.lastName;
        let loginUserName = loginFirstName;
        if (loginLastName) {
            loginUserName = loginFirstName + ' ' + loginLastName;
        }

        let orgName = req.body.n;
        const phone = await formatPhoneNumber(userVal.phoneNumber);
        const baseUrl = 'https://'+req.get('host');
        const url = baseUrl + '/school/login/'+shortCode;
        const message = `Hi ${user??''},%0a`+ ' you are added as Admin in '+ orgName +' by '+loginUserName +'%0a'+
            'Password : '+password+'%0a'+
            'Url : '+url+'%0a';
        logger.debug(message);
        let whatsAppPhone = await formatPhoneNumber(userVal.phoneNumber);
        whatsAppPhone = whatsAppPhone.slice(1);
        await sendMessage(whatsAppPhone, message);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Association created successfully - " + password,
            i: savedOrganization.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = {};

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
        if (req.query.st) {
            const statusFilter = req.query.st;
            query.status = {'$eq': statusFilter};
        }
        query.deletedDate = {'$eq': null};

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = {createdDate: -1};
        const list = await Organization.find(query).select('id name regNo status email phone reference').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Organization.countDocuments(query).exec();
        let responseCategories = [];
        for (let i = 0; i < list.length; i++) {
            responseCategories.push({
                i: list[i].id,
                re: list[i].reference,
                n: list[i].name,
                r: list[i].regNo,
                e: list[i].email,
                ph: list[i].phone,
                s: list[i].status
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseCategories, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const orgId = req.params.id??req.user.orgId;
        const fields = 'id reference name description module shortCode type regNo regDate timezone phone email facebook instagram website twitter address1 address street country state city pin status';
        const organization = await Organization.findOne({ id: orgId, deletedDate: null }).select(fields);
        if (!organization) {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        } else {
            const orgImageUrl = await getFileUrl(organization.id, 'ORGANIZATION_IMAGE');
            const result = {
                i: organization.id,
                r: organization.reference,
                im: orgImageUrl??null,
                n: organization.name??null,
                d: organization.description??null,
                l: organization.link??null,
                m: organization.module??null,
                ph: organization.phone??null,
                e: organization.email??null,
                sc: organization.shortCode??null,
                ty: organization.type??null,
                rn: organization.regNo??null,
                rd: organization.regDate??null,
                tz: organization.timezone??null,
                f: organization.facebook??null,
                in: organization.instagram??null,
                t: organization.twitter??null,
                w: organization.website??null,
                a1: organization.address1??null,
                a: organization.address??null,
                s: organization.street??null,
                co: organization.country??null,
                st: organization.state??null,
                c: organization.city??null,
                p: organization.pin??null,
                cb: organization.createdBy??null,
                cd: organization.createdDate,
                lub: organization.lastUpdatedBy,
                sta: organization.status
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

        const currentItem = await Organization.findOne({ id: req.params.id, deletedDate: null }).select('id regNo hasActiveBankAccount').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
        if (req.body.rn) {
            if (await Organization.findOne({regNo: req.body.rn, deletedDate: null, id: {'$ne': req.params.id}})) {
                logger.info("Already exist");
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRegNumber", "Association with the same registration number already exists"));
            }
        }
        if(req.body.sc) {
            const orgCount = await Organization.countDocuments({ id : {'$ne' : currentItem.id }, shortCode: req.body.sc, deletedDate: null });
            if (orgCount) {
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UniqueShortCode", "Association with the same short code already exists"));
            }
        }
        let dataToUpdate = {
            lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            lastUpdatedBy: req.user.id
        }
        if (req.body.nn) {
            dataToUpdate['name'] = req.body.name;
        }
        if (req.body.d) {
            dataToUpdate['description'] = req.body.d;
        }
        if (req.body.f) {
            dataToUpdate['facebook'] = req.body.f;
        }
        if (req.body.ph) {
            dataToUpdate['phone'] = req.body.ph;
        }
        if (req.body.e) {
            dataToUpdate['email'] = req.body.e;
        }
        if (req.body.rn !== currentItem.regNo ) {
            dataToUpdate['regNo'] = req.body.rn;
        }
        if (req.body.rd) {
            dataToUpdate['regDate'] = req.body.rd;
        }
        if (req.body.tz) {
            dataToUpdate['timezone'] = req.body.tz;
        }
        if (req.body.l) {
            dataToUpdate['link'] = req.body.l;
        }
        if (req.body.l !== currentItem.l) {
            dataToUpdate['language'] = req.body.l;
        }
        if (req.body.t !== currentItem.t) {
            dataToUpdate['type'] = req.body.t;
        }
        if (req.body.tw) {
            dataToUpdate['twitter'] = req.body.tw;
        }
        if (req.body.m) {
            dataToUpdate['module'] = req.body.m;
        }
        if (req.body.w) {
            dataToUpdate['website'] = req.body.w;
        }
        if (req.body.in) {
            dataToUpdate['instagram'] = req.body.in;
        }
        if (req.body.a) {
            dataToUpdate['address1'] = req.body.a;
        }
        if (req.body.a) {
            dataToUpdate['address'] = req.body.a;
        }
        if (req.body.s) {
            dataToUpdate['street'] = req.body.s;
        }
        if (req.body.co) {
            dataToUpdate['country'] = req.body.co;
        }
        if (req.body.st) {
            dataToUpdate['state'] = req.body.st;
        }
        if (req.body.c) {
            dataToUpdate['city'] = req.body.c;
        }
        if (req.body.p) {
            dataToUpdate['pin'] = req.body.p;
        }
        if (req.body.sc) {
            dataToUpdate['shortCode'] = req.body.sc;
        }
        const organization = await Organization.findOneAndUpdate({ id: currentItem.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (organization) {
            logger.debug("Association updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: organization.id,
                n: organization.name,
                d: organization.description,
                t: organization.type?.split(',')??[],
                f: organization.facebook,
                w: organization.website,
                in: organization.instagram,
                st: organization.status,
                cd: organization.createdDate,
                cb: organization.createdBy,
                lud: organization.lastUpdatedDate,
                lub: organization.lastUpdatedBy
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

        const orgId = req.user.orgId;
        const orgData = await Organization.findOne({ id: orgId, deletedDate: null }).select('id status').exec();

        let status = orgData.status;
        let org = {};
        let dataToUpdate = {};

        if (status === 'ACTIVE') {
            dataToUpdate = {
                status: 'INACTIVE',
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        } else {
            dataToUpdate = {
                status: 'ACTIVE',
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        }
        org = await Organization.findOneAndUpdate({ id: orgId }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (org) {
            logger.debug("Association status updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: org.id,
                n: org.name,
                st: org.status,
                cd: org.createdDate,
                cb: org.createdBy,
                lud: org.lastUpdatedDate,
                lub: org.lastUpdatedBy
            }));
        } else {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.hideInUser = async (req, res) => {
    try {

        const orgId = req.params.id;
        const orgData = await Organization.findOne({ id: orgId, deletedDate: null }).select('id hideInUserApp').exec();

        let hideInUserApp = orgData.hideInUserApp;
        let org = {};
        let dataToUpdate = {};

        if (hideInUserApp) {
            dataToUpdate = {
                hideInUserApp: false,
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        } else {
            dataToUpdate = {
                hideInUserApp: true,
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        }
        org = await Organization.findOneAndUpdate({ id: orgId }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (org) {
            logger.debug("Association updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: org.id,
                name: org.name,
                description: org.description,
                regNo: org.regNo,
                status: org.status,
                hideInUserApp: org.hideInUserApp,
                createdDate: org.createdDate,
                createdBy: org.createdBy,
                lastUpdatedDate: org.lastUpdatedDate,
                lastUpdatedBy: org.lastUpdatedBy
            }));
        } else {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.deleteOrg = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedOrg = await Organization.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (updatedOrg) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Association deleted successfully"
            }));
        } else {
            logger.info("Unable to fetch valid Organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.addMember = async (req, res) => {
    try {

        const password = Math.random().toString(36).slice(-6);
        const hashedPassword = await createPassword(password);
        const orgId = req.user.orgId;
        const orgData = await Organization.findOne({ id : orgId, deletedDate : null }).select('name memberCount shortCode');
        const shortCode = orgData.shortCode;
        const result = await addMember(orgId, req.body.pn, req.body.fn, req.user.id, req.body.r, req.body.re, hashedPassword, req.body.e, req.body.a);

        if (result) {
            const userId = result.ui;
            const isExist = result.e;
            const newRole = result.nr;

            if (isExist) {
                if (newRole) {
                    return res.status(RESPONSE_CODES.OK).json(createErrorResp("RoleUpdated", "Role updated successfully"));
                } else {
                    return res.status(RESPONSE_CODES.OK).json(createErrorResp("AlreadyExists", "School member already exists"));
                }
            }

            if (result) {
                const member = await User.findOne({id: userId}).select('id firstName lastName');
                const memberFirstName = req.body.fn;
                const memberLastName = req.body.ln;
                let memberName = memberFirstName;
                if (memberLastName) {
                    memberName = memberFirstName + ' ' + memberLastName;
                }
                const playStore = process.env.PLAY_STORE;
                const appStore = process.env.APP_STORE;
                const phone = await formatPhoneNumber(req.body.m);
                const isOrgSpecific = process.env.IS_ORG_SPECIFIC;
                let orgName = process.env.ORG_NAME;
                if (isOrgSpecific) {
                    orgName = orgData.name;
                }
                const baseUrl = 'https://' + req.get('host');
                const url = baseUrl + '/school/login/' + shortCode;
                const message = `Hi ${memberName},%0a` + ' You are added as a member at ' + orgName + '%0a%0a' +
                    'Password : ' + password + '%0a' +
                    'Url : ' + url + '%0a';
                'Google Play store: ' + playStore + '%0a%0a' +
                'Apple store: ' + appStore + '%0a%0a';
                logger.debug(message);
                let whatsAppPhone = await formatPhoneNumber(req.body.pn);
                whatsAppPhone = whatsAppPhone.slice(1);
                if (!isExist) {
                    await sendMessage(whatsAppPhone, message);
                }

                await User.findOneAndUpdate({id: userId}, {
                    $set: {
                        firstName: req.body.fn ? req.body.fn : member.firstName,
                        lastName: req.body.ln ? req.body.ln : member.lastName,
                        gender: req.body.g,
                        dob: req.body.dob,
                        countryCode: req.body.cc
                    }
                }, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();

                const memberCount = orgData.memberCount;
                const updatedMemberCount = parseInt(memberCount) + 1;
                await Organization.findOneAndUpdate({
                    id: orgId,
                    deletedDate: null
                }, {$set: {memberCount: updatedMemberCount}});
            }
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result,
            password));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.editMember = async (req, res) => {
    try {

        const memberLinkId = req.params.memberId;
        const id = req.params.id;
        const mobile = await formatPhoneNumber(req.body.pn);

        const user = await User.findOne({ id : {'$ne' : id}, phoneNumber : mobile, deletedDate : null });
        if (user) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PhoneExist", "Phone number already exist."));
        }
        const result = await editMember(memberLinkId, req.user.id, req.body.r);

        const existOrgLink = await OrganizationMemberLink.findOne({ id: memberLinkId, deletedDate : null }).populate('user');
        const currentUser = existOrgLink.user;
        if (currentUser) {
            const profileToUpdate = {
                firstName: req.body.fn,
                lastName: req.body.ln,
                email: req.body.e ?? currentUser.email,
                address: req.body.a ?? currentUser.address,
                phoneNumber: mobile
            }

            await User.findOneAndUpdate({id: currentUser.id}, {$set: profileToUpdate}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewOrganization", exception.message));
    }
}

exports.checkUser = async (req, res) => {
    try {

        const result = await checkUser(req.query.m);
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

exports.checkOrgUser = async (req, res) => {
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
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("UserNotFound", 'User not found'));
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

exports.viewMember = async (req, res) => {
    try {

        const organizationMember = await OrganizationMemberLink.findOne({ id: req.params.memberId, deletedDate: null }).populate('user');
        if (!organizationMember) {
            logger.info("Unable to fetch valid association member");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationMemberNotRetrieved", "Association member could not be fetched"));
        } else {
            const firstName = organizationMember.user.firstName;
            const lastName = organizationMember.user.lastName;
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            const profileImageUrl = await getFileUrl(organizationMember.user.id, 'PROFILE_IMAGE');
            const userData = {
                n: name,
                im: profileImageUrl,
                pn: organizationMember.user.get('phoneNumber'),
                m: organizationMember.user.get('mobile'),
                e: organizationMember.user.get('email'),
                a: organizationMember.user.get('address'),
                r: organizationMember.user.get('roles')
            };

            const result = {
                i: organizationMember.id,
                ui: organizationMember.uId??null,
                uid: organizationMember.user.get('id')??null,
                u: userData,
                r: organizationMember.role??null,
                fn: organizationMember.user.get('firstName')??null,
                ln: organizationMember.user.get('lastName')??null,
                dob: organizationMember.user.get('dob')??null,
                g: organizationMember.user.get('gender')??null
            };
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.changeMemberStatus = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const id = req.params.id;
        const orgData = await OrganizationMemberLink.findOne({ id: id, deletedDate: null }).select('id status').exec();

        let status = orgData.status;
        let orgLink = {};
        let dataToUpdate = {};

        if (status === 'ACTIVE') {
            dataToUpdate = {
                status: 'INACTIVE',
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        } else {
            dataToUpdate = {
                status: 'ACTIVE',
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                lastUpdatedBy: req.user.id
            }
        }
        orgLink = await OrganizationMemberLink.findOneAndUpdate({ id: orgId }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (org) {
            logger.debug("Association Member status updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: orgLink.id
            }));
        } else {
            logger.info("Unable to fetch valid organization");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("OrganizationNotRetrieved", "Association could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.deleteMember = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedOrgMember = await OrganizationMemberLink.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (updatedOrgMember) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Association Member deleted successfully"
            }));
        } else {
            logger.info("Unable to fetch valid analysis");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("MemberNotRetrieved", "Member does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.orgMembers = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const type = req.query.t;

        let limit = 0, skip = 0, query = { orgId : orgId, status : 'ACTIVE' };

        if (type) {
            switch (type) {
                case 'staff':
                    query.role = {'$in': ['ADMIN', 'STAFF', 'OFFICE_STAFF']};
                    break;
                case 'teacher':
                    query.role = 'TEACHER';
                    break;
                case 'parent':
                    query.role = 'PARENT';
                    break;
            }
        }
        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (type !== 'teacher' && req.query.r) {
            query.role = req.query.r;
        }
        if (req.query.st) {
            const statusFilter = req.query.st;
            query.status = {'$eq': statusFilter};
        }
        query.deletedDate = {'$eq': null};

        let userQuery = {};
        if (req.query.af) {
            const objectToParse = JSON.parse(req.query.af);
            for (var key in objectToParse) {
                if (objectToParse.hasOwnProperty(key)) {
                    userQuery[`${key}`] = new RegExp(objectToParse[key], 'i');
                    const userList = await User.find( userQuery).select('id').exec();
                    const userIds = userList.map(item => item._id);
                    query.user = { '$in' : userIds };
                }
            }
        }
        if (req.query.se) {
            const searchString = req.query.se.trim();
            const userQuery = { deletedDate : null };
            userQuery.$or = [{firstName: new RegExp(searchString, 'i')},
                {lastName: new RegExp(searchString, 'i')}];
            const userList = await User.find(userQuery).select('id').exec();
            const userIds = userList.map(item => item._id);
            query.user = {'$in': userIds};
        }
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await OrganizationMemberLink.find(query).populate('user').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await OrganizationMemberLink.countDocuments(query).exec();
        let responseCategories = [];
        for (let i = 0; i < list.length; i++) {
            const profileImageUrl = await getFileUrl(list[i].user?.id, 'PROFILE_IMAGE');
            responseCategories.push({
                i: list[i].id,
                ui: list[i].user?.id,
                u: list[i].uId,
                n: list[i].user?.firstName,
                j: list[i].user?.job,
                m: list[i].user?.get('phoneNumber'),
                s: list[i].status,
                r: list[i].role
            });
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseCategories, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveOrganization", exception.message));
    }
}

exports.updateRole = async (req, res) => {
    try {

        const userId = req.params.userId;
        const type = req.body.type;
        let userData = await User.findOne({id: req.user.id}).select('roles').exec();
        const userRoles = userData.roles;
        if (type === 'add') {
            if (userRoles.indexOf('DISTRICT_USER') === -1) {
                userRoles.push('DISTRICT_USER');
            }
        } else {
            userRoles.pop('DISTRICT_USER');
        }
        await User.findOneAndUpdate({ id: userId }, { $set: { roles : userRoles } }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: "Club assigned successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.assignClub = async (req, res) => {
    try {

        const userId = req.params.userId;
        const club = req.body.clubId;
        const type = req.body.type;
        const userData = await User.findOne({ id : userId }).select('clubIds');
        const existClubIds = userData?.clubIds??[];
        if (type === 'add') {
            existClubIds.push(club);
        } else {
            const deleteIndex = existClubIds.findIndex(i => club);
            if (deleteIndex > -1) {
                existClubIds.splice(deleteIndex, 1);
            }
        }

        await User.findOneAndUpdate({ id: userId }, { $set: { clubIds : existClubIds } }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: "Club assigned successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.linkedClubs = async (req, res) => {
    try {

        const userId = req.params.id;

        const clubs = await User.findOne({ id: userId }, '_id : 0').select('clubIds');
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(clubs));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.unAssignClub = async (req, res) => {
    try {

        const userId = req.params.userId;
        let userData = await User.findOne({id: userId}).select('roles').exec();
        const userRoles = userData.roles;
        if (userRoles.indexOf('DISTRICT_USER') !== -1) {
            userRoles.pop('DISTRICT_USER');
        }

        await User.findOneAndUpdate({ id: userId }, { $set: { roles : userRoles, clubIds : '' } }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Club unassigned successfully"
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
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
                orgRole: orgMemberData?.role??user.roles,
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
