const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const User = require("../../models/User");
const { Logger } = require("../../utils/logger");
const { validatePassword, createPassword, generateRandomPassword, getUuid } = require('../../utils/database-util');
const { sendEmailToNewUser } = require('../../utils/notification-util');
const { generateToken } = require('../../utils/token-util');
const logger = new Logger(process.env.LOG_LEVEL);
const jwt = require('jsonwebtoken');
const { getFileUrl, getAllFilesOfUser, totalFileSizeByUser } = require("../../utils/image-upload-service");
const File = require("../../../../models/File");
const OrganizationMemberLink = require("../../../f12-node-organization-app/models/OrganizationMemberLink");
const Organization = require("../../../f12-node-organization-app/models/Organization");
const fs = require("fs");
const multer = require("multer");
const path = require("path");
const {formatPhoneNumber} = require("../../utils/token-util");
const fileStorage = multer.diskStorage({
    filename(req, file, cb) {
        cb(null, `${new Date().toISOString().replace(/:/g, '_')}${path.extname(file.originalname)}`)
    }
})
const videoUpload = multer({ storage: fileStorage }).single('file')

exports.loginUser = async (req, res) => {
    try {

        //CHECK ORGANIZATION
        const shortCode = req.body.sc?.toLowerCase();
        const isAssociationLogin = req.body.ial??'0';
        let orgData = [];
        if (isAssociationLogin === '1') {
            if (!shortCode) {
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "No Organization"));
            }
            orgData = await Organization.findOne({ shortCode : shortCode, deletedDate : null }).select('id module timezone');
            if (!orgData) {
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "No Organization"));
            }
        }
        if (!req.body.pn || !req.body.p) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const phone = await formatPhoneNumber(req.body.pn);
        const user = await User.findOne({ phoneNumber: phone, roles: { $in: ['ADMIN', 'SUPER_ADMIN', 'STAFF', 'TEACHER', 'USER'] }, isActive: true }).
        select('id password mobile phoneNumber roles email').exec();
        if (user) {
            const userRole = user.roles || [];
            const isSuperAdmin = Array.isArray(userRole) && userRole.includes('SUPER_ADMIN');
            if (!shortCode && !isSuperAdmin) {
                return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUrl", "Use Association login url to continue"));
            }
            let orgLink = {};
            if (orgData?.id) {
                orgLink = await OrganizationMemberLink.findOne({
                    orgId: orgData.id,
                    user: user._id,
                    deletedDate : null
                }).select('id role').exec();
                if (!orgLink) {
                    if (isSuperAdmin) {
                        orgLink = { role: ['SUPER_ADMIN'] };
                    } else {
                        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("LoginUnsuccessful", "User doesn't exist on this organization"));
                    }
                }
            }
            let passwordValidity = await validatePassword(req.body.p, user.password);
            //let passwordValidity = true;
            if (!passwordValidity) {
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Invalid username/password"));
            }
            const role = user.roles;
            const updatedUser = await User.findOneAndUpdate({ id: user.id }, { $set: { isLoggedIn: true, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            const orgImgUrl = orgData?.id ? await getFileUrl(orgData.id, 'ORGANIZATION_IMAGE') : '';
            // Regenerating token for future use
            let orgRole = isSuperAdmin ? ['SUPER_ADMIN'] : '';
            let orgId = '';
            let token = '';
            if (orgData?.id) {
                token = await generateToken({user: {id: updatedUser.id, roles: updatedUser.roles, orgId: orgData.id, timezone: orgData.timezone??'Asia/Kolkata' }});
                orgRole = isSuperAdmin ? ['SUPER_ADMIN'] : orgLink.role;
                orgId = orgData.id;
            } else {
                token = await generateToken({user: {id: updatedUser.id, roles: updatedUser.roles}});
            }

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Login Successful",
                t: token,
                token: token,
                oi: orgId,
                or: orgRole,
                oim: orgImgUrl,
                u: {
                    i: user.id,
                    fn: user.profile?.get('firstName'),
                    ln: user.profile?.get('lastName'),
                    mo: user.mobile,
                    pn: user.phoneNumber??null,
                    e: user.email,
                    im: profileImageUrl,
                    r: user.roles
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

exports.logoutUser = async (req, res) => {
    try {

        const user = await User.findOne({ id: req.user.id, roles: { $in: ['ADMIN', 'SUPER_ADMIN', 'STAFF', 'TEACHER'] } }).exec();
        if (user) {
            await User.findOneAndUpdate({ id: req.user.id }, { $set: { isLoggedIn: false, modifiedDate: new Date(), currentToken: '' } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Logout Successful"
            }));
        }
        else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("LogoutUnsuccessful", "User could not be validated"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LogoutUnsuccessful", exception.message));
    }
}

exports.addNewUser = async (req, res) => {
    try {

        if (!req.body.email) {
            logger.info("Invalid email. Could not register user");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        // Check to see if there is already one user registered with same email
        const registeredUser = await User.findOne({ email: req.body.email, roles: { $in: ['ADMIN', 'SUPER_ADMIN'] } }).exec();
        if (registeredUser) {
            logger.error("Already one user registered with same email");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequest", "Email is already used by another user. Please login to continue"));
        }

        const generatedPassword = req.body.password ? req.body.password : await generateRandomPassword(7);
        if (!(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,16}$/.test(generatedPassword))) {
            logger.error("User validation failed. Password must contain at least one number, one letter and must be at least 6 characters");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Validation failed. Password must contain at least one number, one letter and must be at least 6 characters"));
        }
        const hashedPassword = await createPassword(generatedPassword)
        const userReq = new User({
            id: getUuid(),
            name: `${req.body.firstName} ${req.body.lastName}`,
            isLoggedIn: false,
            modifiedDate: new Date(),
            isActive: false,
            email: req.body.email,
            password: hashedPassword,
            roles: req.body.role ? [req.body.role?.toUpperCase()] : ['ADMIN'],
            profile: {
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                address1: req.body.address1,
                address2: req.body.address2,
                city: req.body.city,
                state: req.body.state,
                country: req.body.country,
                pin: req.body.pin
            }
        });

        const adminUser = await userReq.save();
        if (req.body.notifyUser) {
            let validUntil = new Date();
            validUntil.setDate(validUntil.getDate() + 1);
            const token = await generateToken({ user: { id: adminUser.id, validUntil: validUntil } });
            const oneTimeLink = `http://${req.headers['host']}/user/cms/verify/${token}`;
            await sendEmailToNewUser(adminUser.email, oneTimeLink);
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "User creation successful"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UserNotRegistered", exception.message));
    }
}

exports.verifyNewUser = async (req, res) => {
    try {

        // We will receive a jwt token here. The token contains userId and validity
        const verifiedToken = jwt.verify(req.params.token, process.env.TOKEN_SECRET);
        if (verifiedToken && verifiedToken.user) {
            const userToVerify = verifiedToken.user;
            const now = new Date();
            const validDate = new Date(userToVerify?.validUntil);
            if (validDate > now) {
                logger.debug("Valid token received and valid time check done");
                await User.findOneAndUpdate({ id: userToVerify?.id }, { $set: { isActive: true } }, { new: true, upsert: false, useFindAndModify: false }).exec();
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse("Successfully verified"));
            } else {
                logger.info("User verification failed with expired token");
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", "JWT token is expired"));
            }
        } else {
            logger.info("User verification failed");
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", "JWT token is invalid"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", exception.message));
    }
}

exports.getDashboardData = async (req, res) => {
    try {

        logger.debug("Fetching dashboard data");
        const gu = await User.countDocuments({ roles: { $in: ['GUEST'] } }).exec();
        const t = await User.countDocuments({ roles: { $in: ['TEACHER'] } }).exec();
        const p = await User.countDocuments({ roles: { $in: ['PARENT'] } }).exec();
        const s = await User.countDocuments({ roles: { $in: ['STAFF'] } }).exec();
        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            gu,
            t,
            p,
            s,
            lu: gu + t + p + s,
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.getMyProfile = async (req, res) => {
    try {

        const user = await User.findOne({ id: req.user.id/*, roles: { $in: ['ADMIN', 'SUPER_ADMIN'] }*/ });
        if (user) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            const profileImage = await File.findOne({ referenceId: user.id, imageType: 'PROFILE_IMAGE', deletedDate : null }).sort({ createdDate: -1 }).select('info').exec();
            const profileImageName = profileImage?.info.get('name');
            logger.debug("Valid user found in datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: user.id,
                fn: user.firstName,
                ln: user.lastName,
                e: user.email,
                im: profileImageUrl,
                in: profileImageName??null,
                g: user.gender,
                ms: user.maritalStatus,
                dob: user.dob,
                a1: user.address1,
                a2: user.address2,
                c: user.city,
                st: user.state,
                co: user.country,
                p: user.pin
            }));
        }
        else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.updateMyProfile = async (req, res) => {
    try {

        const currentUser = await User.findOne({ id: req.user.id }).exec();
        if (!currentUser) {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

        const profileToUpdate = {
            email: req.body.e ? req.body.e : null,
            name: req.body.n ? req.body.n : null,
            firstName: req.body.fn ? req.body.fn : null,
            lastName: req.body.ln ? req.body.ln : null,
            gender: req.body.g ? req.body.g : null,
            maritalStatus: req.body.ms ? req.body.ms : null,
            dob: req.body.dob ? req.body.dob : null,
            address1: req.body.a1 ? req.body.a1 : null,
            address2: req.body.a2 ? req.body.a2 : null,
            city: req.body.c ? req.body.c : null,
            state: req.body.st ? req.body.st : null,
            country: req.body.co ? req.body.co : null,
            pin: req.body.p ? req.body.p : null,
            timeZone: req.body.t ? req.body.t : null
        }

        const user = await User.findOneAndUpdate({ id: req.user.id }, { $set: { profile: profileToUpdate, email : req.body.e, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        if (user && user.profile) {
            logger.debug("User profile updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: user.id,
                fn: user.profile?.get('firstName'),
                ln: user.profile?.get('lastName'),
                e: user.profile?.get('email'),
                t: user.timeZone,
                g: user.profile?.get('gender'),
                ms: user.profile?.get('maritalStatus'),
                dob: user.profile?.get('dob'),
                a1: user.profile?.get('address1'),
                a2: user.profile?.get('address2'),
                c: user.profile?.get('city'),
                st: user.profile?.get('state'),
                co: user.profile?.get('country'),
                p: user.profile?.get('pin')
            }));
        }
        else {
            logger.info("Unable to fetch valid user");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.viewUserProfile = async (req, res) => {
    try {

        const user = await User.findOne({ id: req.params.id });
        if (!user) {
            logger.error("User not found");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("ProfileNotRetrieved", "User could not be found"));
        }
        const totalFileSize = await totalFileSizeByUser(user.id);
        let profileToReturn = {
            i: user.get('id'),
            fn: user.get('name'),
            ili: user.get('isLoggedIn'),
            md: user.get('modifiedDate'),
            ia: user.get('isActive'),
            e: user.get('email'),
            pn: user.get('phoneNumber'),
            mo: user.get('mobile'),
            t: user.get('time'),
            r: user.get('roles'),
            tf: totalFileSize??0
        };

        if (user && user.profile) {
            const profileImageUrl = await getFileUrl(user.id, 'PROFILE_IMAGE');
            profileToReturn.pr = {
                fn: user.profile.get('firstName'),
                ln: user.profile.get('lastName'),
                e: user.profile.get('email'),
                gender: user.profile.get('gender'),
                ms: user.profile.get('maritalStatus'),
                im: profileImageUrl,
                dob: user.profile.get('dob'),
                l: user.profile.get('languages') ? user.profile.get('languages').split(',') : [],
                q: user.profile.get('qualification'),
                a1: user.profile.get('address1'),
                a2: user.profile.get('address2'),
                c: user.profile.get('city'),
                st: user.profile.get('state'),
                co: user.profile.get('country'),
                p: user.profile.get('pin'),
                a: user.profile.get('about')
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(profileToReturn));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ProfileNotRetrieved", exception.message));
    }
}

exports.importMembers = async (req, res) => {
    try {

        const reader = require('xlsx');
        videoUpload(req, res, error => {
            const file = reader.readFile(req.file.path)
            let data = [];
            const sheets = file.SheetNames
            for (let i = 0; i < sheets.length; i++) {
                const temp = reader.utils.sheet_to_json(
                    file.Sheets[file.SheetNames[i]])
                temp.forEach((res) => {
                    data.push(res)
                });
            }
            //DELETE THE FILE
            fs.unlinkSync(req.file.path);
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(data));
        });

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}

exports.saveImportedUsers = async (req, res) => {
    try {

        const data = req.body.data;
        let validationArr = [];
        if (data.length) {
            for (let i = 0; i < data.length; i++) {
                const generatedPassword = data[i].password ? data[i].password : await generateRandomPassword(7);
                const hashedPassword = await createPassword(generatedPassword);
                const email = data[i].email;
                const mobile = '+'+data[i].mobile;
                const phone = await formatPhoneNumber(mobile);
                const isExistUser = await User.countDocuments({ email : email });
                const isExistUserByPhone = await User.countDocuments({ mobile : phone });
                if (isExistUser) {
                    validationArr.push({
                        email: email,
                        reason: 'Already Exist'
                    });
                } else if(isExistUserByPhone)  {
                    validationArr.push({
                        phone: mobile,
                        reason: 'Already Exist'
                    });
                } else {
                    const userReq = new User({
                        id: getUuid(),
                        name: data[i].firstName,
                        mobile: phone,
                        isLoggedIn: false,
                        modifiedDate: new Date(),
                        isActive: false,
                        email: data[i].email,
                        password: hashedPassword,
                        roles: data[i].role ? [data[i].role?.toUpperCase()] : ['ADMIN'],
                        profile: {
                            firstName: data[i].firstName,
                            lastName: data[i].lastName,
                            address1: data[i].address1,
                            address2: data[i].address2,
                            city: data[i].city,
                            state: data[i].state,
                            country: data[i].country,
                            pin: data[i].pin
                        }
                    });
                    const user = await userReq.save();
                    //Send Email
              /*      let validUntil = new Date();
                    validUntil.setDate(validUntil.getDate() + 1);
                    const token = await generateToken({user: {id: user.id, validUntil: validUntil}});
                    const oneTimeLink = `http://${req.headers['host']}/user/cms/verify/${token}`;
                    await sendEmailToNewUser(user.email, oneTimeLink);*/
                }
            }
            if (validationArr.length) {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    success: true,
                    validationArr,
                    message: "User Imported Successfully",
                }));
            } else {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    success: true,
                    message: "User Imported Successfully",
                }));
            }
        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Select any user and continue"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OrganizationNotRetrieved", exception.message));
    }
}
