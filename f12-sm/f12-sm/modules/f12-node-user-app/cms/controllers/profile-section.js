const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../utils/response-util');
const {Logger} = require('../../utils/logger');
const User = require('../../models/User');
const {getUuid} = require('../../utils/database-util');
const {getFileUrl} = require('../../utils/image-upload-service');
const {createPassword} = require("../../utils/database-util");
const logger = new Logger(process.env.LOG_LEVEL);
const { sendEmailToUser } = require('../../../../controllers/notification');
const OrganizationMemberLink = require("../../../f12-node-organization-app/models/OrganizationMemberLink");

exports.getSelfProfile = async (req, res) => {
    try {

        const user = await User.findOne({id: req.user.id});
        if (user) {
            const orgMember = await OrganizationMemberLink.findOne({
                orgId: req.user.orgId,
                user: user._id,
                status: 'ACTIVE',
                deletedDate: null
            }).select('role');
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: user.id,
                pi: profileImageUrl,
                r: orgMember.role??null,
                fn: user.firstName,
                ln: user.lastName,
                j: user.job??null,
                p: user.phoneNumber??null,
                ap: user.mobile??null,
                ed: user.education??null,
                e: user.email,
                s: user.salary??null,
                a: user.address??null,
                c: user.city??null,
                st: user.state??null,
                co: user.country??null,
                ipu: !!user.password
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

exports.updateSelfProfile = async (req, res) => {
    try {

        const isBus = req.body.t;
        const currentUser = await User.findOne({id: req.user.id}).exec();
        if (!currentUser) {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

        let user = {};
        if (isBus) {
            const updatedData = {
                firstName: req.body.fn ? req.body.fn : currentUser.firstName,
                lastName: req.body.ln ? req.body.ln : currentUser.lastName,
                email: req.body.e ? req.body.e : currentUser.email,
                address: req.body.a1 ? req.body.a1 : currentUser.address
            }
            user = await User.findOneAndUpdate({id: req.user.id}, {$set: updatedData}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: user.get('id'),
                fn: user.firstName,
                ln: user.lastName,
                e: user.email,
                a: user.address
            }));
        } else {
            const profileToUpdate = {
                firstName: req.body.fn ? req.body.fn : currentUser?.get('firstName'),
                lastName: req.body.ln ? req.body.ln : currentUser?.get('lastName'),
                email: req.body.e ? req.body.e : currentUser?.get('email'),
                gender: req.body.g ? req.body.g : currentUser?.get('gender'),
                maritalStatus: req.body.ms ? req.body.ms : currentUser?.get('maritalStatus'),
                dob: req.body.dob ? req.body.dob : currentUser?.get('dob'),
                languages: req.body.l ? req.body.l : currentUser?.get('languages'),
                qualification: req.body.q ? req.body.q : currentUser?.get('qualification'),
                latitude: req.body.la ? req.body.la : currentUser?.get('latitude'),
                longitude: req.body.lo ? req.body.lo : currentUser?.get('longitude'),
                street: req.body.s ? req.body.s : currentUser?.get('street'),
                district: req.body.d ? req.body.d : currentUser?.get('district'),
                address1: req.body.a1 ? req.body.a1 : currentUser?.get('address1'),
                address2: req.body.a2 ? req.body.a2 : currentUser?.get('address2'),
                city: req.body.c ? req.body.c : currentUser?.get('city'),
                state: req.body.s ? req.body.s : currentUser?.get('state'),
                country: req.body.co ? req.body.co : currentUser?.get('country'),
                countryCode: req.body.cc ? req.body.cc : currentUser?.get('countryCode'),
                countryName: req.body.cn ? req.body.cn : currentUser?.get('countryName'),
                pin: req.body.p ? req.body.p : currentUser?.get('pin'),
                about: req.body.a ? req.body.a : currentUser?.get('about'),
                timeZone: req.body.t ? req.body.t : currentUser?.get('timeZone')
            }

            user = await User.findOneAndUpdate({id: req.user.id}, {$set: {profile: profileToUpdate}}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();

            if (user && user.profile) {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    i: user.get('id'),
                    fn: user.profile.get('firstName'),
                    ln: user.profile.get('lastName'),
                    e: user.profile.get('email'),
                    g: user.profile.get('gender'),
                    ms: user.profile.get('maritalStatus'),
                    dob: user.profile.get('dob'),
                    l: user.profile.get('languages') ? user.profile.get('languages').split(',') : [],
                    q: user.profile.get('qualification'),
                    s: user.profile.get('street'),
                    d: user.profile.get('district'),
                    la: user.profile.get('latitude'),
                    lo: user.profile.get('longitude'),
                    a1: user.profile.get('address1'),
                    a2: user.profile.get('address2'),
                    c: user.profile.get('city'),
                    st: user.profile.get('state'),
                    co: user.profile.get('country'),
                    cc: user.profile.get('countryCode'),
                    cn: user.profile.get('countryName'),
                    p: user.profile.get('pin'),
                    a: user.profile.get('about'),
                    t: user.profile.get('timeZone')
                }));
            } else {
                logger.info("Unable to fetch valid user");
                return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
            }
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.updateEmail = async (req, res) => {
    try {

        const currentUser = await User.findOne({id: req.user.id}).exec();
        if (!currentUser) {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }
        const email = req.body.email;

        const profileToUpdate = {
            firstName: currentUser.profile?.get('firstName'),
            lastName: currentUser.profile?.get('lastName'),
            email: email ? email : currentUser.profile?.get('email'),
            gender: currentUser.profile?.get('gender'),
            maritalStatus: currentUser.profile?.get('maritalStatus'),
            dob: currentUser.profile?.get('dob'),
            languages: currentUser.profile?.get('languages'),
            qualification: currentUser.profile?.get('qualification'),
            latitude: currentUser.profile?.get('latitude'),
            longitude: currentUser.profile?.get('longitude'),
            street: currentUser.profile?.get('street'),
            district: currentUser.profile?.get('district'),
            address1: currentUser.profile?.get('address1'),
            address2: currentUser.profile?.get('address2'),
            city: currentUser.profile?.get('city'),
            state: currentUser.profile?.get('state'),
            country: currentUser.profile?.get('country'),
            countryCode: currentUser.profile?.get('countryCode'),
            countryName: currentUser.profile?.get('countryName'),
            pin: currentUser.profile?.get('pin'),
            about: currentUser.profile?.get('about'),
            timeZone: currentUser.profile?.get('timeZone'),
            anniversary: currentUser.profile?.get('anniversary'),
        }
        const password = Math.random().toString(36).slice(-6);
        const hashedPassword = await createPassword(password)
        const user = await User.findOneAndUpdate({id: req.user.id}, {$set: {profile : profileToUpdate, email : email, password : hashedPassword}}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        const firstName = currentUser.profile.get('firstName');
        const lastName = currentUser.profile.get('lastName');
        let name = firstName;
        if (lastName) {
            name = firstName+' '+lastName;
        }
        const bodyText = `Hello ${name}, <br/>Login credentials : <br><br>
        Email : ${email}<br>
        Password : ${password}<br><br>
        Please contact admin in case of any queries.<br>Thank you!`;
        const subject = 'ClubzApp-CMS : Access Details';
        await sendEmailToUser(email, subject, bodyText);
        if (user) {
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Email has been updated successfully",
                id: req.user.id,
                email: email
            }));
        } else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.updatePassword = async (req, res) => {
    try {

        const password = req.body.p;
        const confirmPassword = req.body.cp;
        if (confirmPassword && password !== confirmPassword) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("PasswordMismatch", "Conform Password must be same as password"));
        }
        const currentUser = await User.findOne({id: req.user.id}).exec();
        if (!currentUser) {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

        const hashedPassword = await createPassword(password)
        const user = await User.findOneAndUpdate({id: req.user.id}, {$set: { password : hashedPassword}}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        const firstName = currentUser.profile.get('firstName');
        const lastName = currentUser.profile.get('lastName');
        let name = firstName;
        if (lastName) {
            name = firstName+' '+lastName;
        }
      /*  const bodyText = `Hello ${name}, <br/>You are updated your account password. Please use the following email & password to login to the system<br><br>
        Email : ${currentUser.email}<br><br>
        Password : ${password}<br><br>
        Please contact admin in case of any queries.<br>Thank you!`;
        const subject = 'Password Changes - School';
        await sendEmailToUser(currentUser.email, subject, bodyText);*/
        if (user) {
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Password has been updated successfully",
                id: req.user.id
            }));
        } else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.getFullSelfProfile = async (req, res) => {
    try {

        const user = await User.findOne({id: req.user.id});
        let profileToReturn = {};

        if (user && user.profile) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            profileToReturn.profile = {
                id: user.get('id'),
                firstName: user.profile.get('firstName'),
                lastName: user.profile.get('lastName'),
                email: user.profile.get('email'),
                roles: user.get('roles'),
                phoneNumber: user.phoneNumber,
                mobile: user.mobile,
                gender: user.profile.get('gender'),
                maritalStatus: user.profile.get('maritalStatus'),
                dob: user.profile.get('dob'),
                img: profileImageUrl,
                languages: user.profile.get('languages') ? user.profile.get('languages').split(',') : [],
                qualification: user.profile.get('qualification'),
                address1: user.profile.get('address1'),
                address2: user.profile.get('address2'),
                city: user.profile.get('city'),
                state: user.profile.get('state'),
                cnry: user.profile.get('country'),
                ctCd: user.profile.get('countryCode'),
                ctNm: user.profile.get('countryName'),
                pin: user.profile.get('pin'),
                about: user.profile.get('about'),
                time: user.profile.get('timeZone')
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(profileToReturn));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.getFullAnotherProfile = async (req, res) => {
    try {

        const user = await User.findOne({ id: req.params.userId });

        let profileToReturn = {};
        if (user && user.profile) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');

            profileToReturn.profile = {
                id: user.get('id'),
                fName: user.profile.get('firstName'),
                lName: user.profile.get('lastName'),
                email: user.profile.get('email'),
                roles: user.roles,
                ph: user.phoneNumber,
                mob: user.mobile,
                gender: user.profile.get('gender'),
                mStat: user.profile.get('maritalStatus'),
                dob: user.profile.get('dob'),
                img: profileImageUrl ?? "",
                lang: user.profile.get('languages') ? user.profile.get('languages').split(',') : [],
                quali: user.profile.get('qualification'),
                add1: user.profile.get('address1'),
                add2: user.profile.get('address2'),
                city: user.profile.get('city'),
                state: user.profile.get('state'),
                cnry: user.profile.get('country'),
                ctCo: user.profile.get('countryCode'),
                ctNm: user.profile.get('countryName'),
                pin: user.profile.get('pin'),
                about: user.profile.get('about'),
                time: user.profile.get('timeZone')
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(profileToReturn));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.getAppUserList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = ''
        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }

        let query = { 'id': { '$ne': req.user.id } }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query[`${'profile.firstName'}` || `${'profile.lastName'}`] = new RegExp(searchString, 'i');
        }
        if (req.query.r) {
            const rolesToFetch = req.query.r.trim().toUpperCase().split(',');
            query.roles = { '$in': rolesToFetch };
        } else {
            query.roles = { '$nin': ['ADMIN', 'SUPER_ADMIN', 'STAFF', 'TEACHER'] };
        }

        if (req.query.af) {
            const objectToParse = JSON.parse(req.query.af);
            for (var key in objectToParse) {
                if (objectToParse.hasOwnProperty(key)) {
                    query[`${key}`] = objectToParse[key];
                }
            }
        }
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        let responseUsers = [];
        const users = await User.find(query).limit(limit).skip(skip).exec();
        const totalUsers = await User.countDocuments(query).exec();
        for (let i = 0; i < users.length; i++) {
            const item = users[i];
            const profileImageUrl = await getFileUrl(item.id, 'PROFILE_IMAGE');
            const userProfile = item.profile;
            let profile = [];
            if (userProfile) {
                profile = {
                    fn: userProfile.get('firstName') ?? '',
                    ln: userProfile.get('lastName') ?? '',
                    e: userProfile.get('email') ?? '',
                    r: item.roles,
                    g: userProfile.get('gender') ?? '',
                    ms: userProfile.get('maritalStatus') ?? '',
                    im: profileImageUrl,
                    dob: userProfile.get('dob') ?? '',
                    l: userProfile.get('languages') ? userProfile.get('languages').split(',') : [],
                    q: userProfile.get('qualification') ?? '',
                    a1: userProfile.get('address1') ?? '',
                    a2: userProfile.get('address2') ?? '',
                    c: userProfile.get('city') ?? '',
                    st: userProfile.get('state') ?? '',
                    co: userProfile.get('country') ?? '',
                    cc: userProfile.get('countryCode') ?? '',
                    cn: userProfile.get('countryName') ?? '',
                    p: userProfile.get('pin') ?? '',
                    a: userProfile.get('about') ?? '',
                    t: userProfile.get('timeZone') ?? ''
                };
            }

            responseUsers.push({
                i: item.id,
                n: item.name??null,
                m: item.meta??null,
                pn: item.phoneNumber??null,
                mo: item.mobile??null,
                t: item.timezone??null,
                e: item.email??null,
                ia: item.isActive??false,
                pr: profile
            });
        }
        if (users && users.length > 0) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseUsers, {
                totalItems: totalUsers
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([]));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

async function isValidRole(uiRole) {
    const uiRoleInCaps = uiRole.toUpperCase();
    const supportedRoles = [
        'ADMIN',
        'SUPER_ADMIN',
        'TEACHER',
        'STAFF',
        'PARENT'
    ];

    if (supportedRoles.indexOf(uiRoleInCaps) === -1) {
        logger.info(`Role ${uiRole} is not supported`);
        return ['GUEST']
    } else {
        return [uiRoleInCaps]
    }
}

exports.updateRole = async (req, res) => {
    try {

        const role = req.body.role;
        const currentUser = await User.findOne({ id: req.user.id }).exec();
        if (!currentUser) {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }
        const currentRole = currentUser.roles.toString();

        const userRoles = await isValidRole(role);
        let userReqObject = {
            modifiedDate: new Date(),
            roles: userRoles
        }
        const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: userReqObject }, { new: true, upsert: false, useFindAndModify: false }).exec();
        if (updatedUser) {
            logger.debug("User role updated in datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: updatedUser.id,
                roles: updatedUser.get('roles')
            }));
        } else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.getUser = async (req, res) => {
    try {

        let userId = req.params.id;
        const user = await User.findOne({ id: userId });
        let responseData = [];

        if (user && user.profile) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');

            responseData = {
                id: user.get('id'),
                roles: user.roles ?? null,
                fName: user.profile.get('firstName'),
                lName: user.profile.get('lastName'),
                ph: user.phoneNumber,
                mob: user.mobile,
                email: user.profile.get('email'),
                gender: user.profile.get('gender'),
                mStat: user.profile.get('maritalStatus'),
                dob: user.profile.get('dob'),
                lang: user.profile.get('languages') ? user.profile.get('languages').split(',') : [],
                quali: user.profile.get('qualification'),
                lati: user.profile.get('latitude'),
                longi: user.profile.get('longitude'),
                strt: user.profile.get('street'),
                dist: user.profile.get('district'),
                add1: user.profile.get('address1'),
                add2: user.profile.get('address2'),
                city: user.profile.get('city'),
                state: user.profile.get('state'),
                cnry: user.profile.get('country'),
                ctCo: user.profile.get('countryCode'),
                ctNm: user.profile.get('countryName'),
                pin: user.profile.get('pin'),
                about: user.profile.get('about'),
                img: profileImageUrl
            };
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseData));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}
