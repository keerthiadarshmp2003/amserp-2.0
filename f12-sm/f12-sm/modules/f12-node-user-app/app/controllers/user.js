const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const { Logger } = require('../../utils/logger');
const User = require('../../models/User');
const AppInstallation = require('../../models/AppInstallation');
const { getUuid } = require('../../utils/database-util');
const { formatPhoneNumber, generateToken, getJWTToken } = require("../../utils/token-util");
const { sendOtpToPhone, validateOtpToPhone, sendMessage, sendEmailToNewUser } = require('../../utils/notification-util');
const { createPassword } = require('../../utils/database-util');
const {setItem} = require("../../utils/cache");
const Organization = require("../../../f12-node-organization-app/models/Organization");
const logger = new Logger(process.env.LOG_LEVEL);

exports.loginWithEmail = async (req, res) => {
    try {

        const user = await User.findOne({ email : req.body.email, deletedDate : null });
        const type = req.body.type;
        let validationResult = false;
        if (!req.body.email) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Please enter email and continue"));
        }
        if (type === 'otp') {
            validationResult = await validateOtpToPhone(req.body.email, req.body.otp);
            validationResult = true;
            if (validationResult) {
                const user = await User.findOne({ id : req.user.id, deletedDate : null }).select('id roles');
                let roles = user.roles;
                if (!user.roles.includes('COACH')) {
                    if (!user.roles.includes('PLAYER')) {
                        roles.push('PLAYER')
                    }
                }

                /*const authHeader = req.header('authorization');
                const jwtToken = await getJWTToken(authHeader);
                const deviceId = jwtToken.device??'';*/
                const token = await generateToken({ user: { orgId: req.body.oi, id: user.id, roles: user.roles } });

                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    message: "Validation Successful",
                    token,
                    isOnboardingComplete: false,
                    id: user.id,
                    roles: user.roles,
                    isNewUser: user.isPasswordUpdated
                }));
            } else {
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Validation Unsuccessful"));
            }
        } else if (type === 'change-email') {
            const existUser = await User.findOne({ email : req.body.email, deletedDate : null });
            if (!existUser) {
                const user = await User.findOne({id: req.user.id, deletedDate: null}).select('id roles');
                validationResult = await validateOtpToPhone(req.body.email, req.body.otp);
                if (validationResult) {
                    const updatedUser = await User.findOneAndUpdate({id: user.id}, {
                        $set: {
                            email: req.body.email,
                            modifiedDate: new Date()
                        }
                    }, {new: true, upsert: false, useFindAndModify: false}).exec();

                    return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                        message: "Email updated successfully",
                        isOnboardingComplete: true,
                        id: updatedUser.id,
                        roles: updatedUser.roles,
                        isNewUser: false
                    }));
                } else {
                    return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                        message: "User already exist with the email",
                        id: existUser.id,
                        roles: existUser.roles
                    }));
                }
            } else {
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Validation Unsuccessful"));
            }
        } else {
            let passwordValidity = await validatePassword(req.body.password, user.password);
            if (!passwordValidity) {
                logger.info("Password mismatch");
                return res.status(RESPONSE_CODES.OK).json(createErrorResp("InvalidRequest", "Invalid username/password"));
            }
            let roles = user.roles;
            if (!user.roles.includes('COACH')) {
                if (!user.roles.includes('PLAYER')) {
                    roles.push('PLAYER')
                }
            }

            await User.findOneAndUpdate({ id: user.id, deletedDate : null }, { $set: { isLoggedIn: true, modifiedDate: new Date(), roles: roles } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            // Regenerating token for future use
            /*const authHeader = req.header('authorization');
            const jwtToken = await getJWTToken(authHeader);
            const deviceId = jwtToken.device??'';
            const userId = jwtToken.user.id??'';*/
            const userId = user.id;
            const appUser = await User.findOne({ id : userId, deletedDate : null }).select('id');
            const token = await generateToken({ user: { orgId: req.body.oi, id: user.id, roles: user.roles } });

/*
            await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: appUser._id, deletedDate : null }, { $set : { user: user._id, currentToken : token }});
*/
            let onBoardingStatus = !!(user?.roles?.indexOf('GUEST') === -1 && user?.profile);
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Validation Successful",
                token,
                isOnboardingComplete: onBoardingStatus,
                id: user.id,
                roles: user.roles,
                isNewUser: false
            }));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.forgotPassword = async (req, res) => {
    try {

        if (!req.body.email) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Please enter email and continue"));
        }
        const type = req.body.type;
        if (type === 'forgot') {
            const user = await User.findOne({ email: req.body.email, deletedDate : null }).select('id forgotOtpCount forgotOtpTime profile email roles').exec();
            if (user) {
                const forgotOtpCount = user.forgotOtpCount ?? 0;
                const forgotOtpTime = user.forgotOtpTime ?? 0;
                const currentTime = new Date();
                /*const authHeader = req.header('authorization');
                const jwtToken = await getJWTToken(authHeader);
                const deviceId = jwtToken.device??'';
                const userId = jwtToken.user.id??'';*/
                const userId = user.id;
                const appUser = await User.findOne({ id : userId, deletedDate : null }).select('id');
                const token = await generateToken({ user: { id: user.id, roles: user.roles } });
                if (forgotOtpTime) {
                    const timeDiff = minutesDiff(currentTime, forgotOtpTime);
                    if (forgotOtpCount > 20 && timeDiff <= 1440) {
                        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                            'message': 'Please use the last otp you have received',
                            token
                        }));
                    } else if (timeDiff > 1440) {
                        const otpData = {forgotOtpCount: 0, forgotOtpTime: null};
                        await User.findOneAndUpdate({id: user.id}, {$set: otpData}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                } else {
                    const otpData = {forgotOtpCount: parseInt(forgotOtpCount + 1), forgotOtpTime: new Date()};
                    await User.findOneAndUpdate({id: user.id}, {$set: otpData}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }
                const otp = makeid(4);
                logger.debug("email otp=" + otp);
                let customerName = user.profile?.get('firstName');
                let customerEmail = user.email;
                const bodyText = `Hello ${customerName}, <br/>Your OTP is : ` + otp + `<br/>`;
                const subject = 'Forgot Password OTP';
                await sendEmailToNewUser(customerEmail, subject, bodyText);
                await setItem(customerEmail, otp.toString());
               /* await AppInstallation.findOneAndUpdate({
                    deviceArn: deviceId,
                    user: appUser._id,
                    deletedDate: null
                }, {$set: {currentToken: token, user: user._id}});*/
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    'message': 'OTP sent to email'+otp,
                    id: user.id,
                    token
                }));
            } else {
                return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", "Please enter correct email"));
            }
        } else if (type === 'reset') {
            const user = await User.findOne({ email: req.body.email, deletedDate : null }).select('id resetOtpCount resetOtpTime profile email').exec();
            if (user) {
                const resetOtpTime = user.resetOtpTime ?? null;
                const resetOtpCount = user.resetOtpCount ?? 0;
                const currentTime = new Date();
                if (resetOtpTime) {
                    const timeDiff = minutesDiff(currentTime, resetOtpTime);
                    if (resetOtpCount > 20 && timeDiff <= 1440) {
                        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                            'message': 'Please use the last otp you have received'
                        }));
                    } else if (timeDiff > 1440) {
                        const otpData = {resetOtpCount: 0, resetOtpTime: null};
                        await User.findOneAndUpdate({id: user.id}, {$set: otpData}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                } else {
                    const otpData = {resetOtpCount: parseInt(resetOtpCount + 1), resetOtpTime: new Date()};
                    await User.findOneAndUpdate({id: user.id}, {$set: otpData}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }
                const otp = makeid(4);
                logger.debug("email otp=" + otp);
                let customerName = user.profile?.get('firstName');
                let customerEmail = user.email;
                const bodyText = `Hello ${customerName}, <br/>Please use the verification code below for Kanban app  <br/>` + otp + `<br/>`
                    +`If you did not initiate this login request, someone may be trying to gain access to your account.<br/>`
                    +`If you need help, please write to support@test.com`;
                const subject = 'Reset Password OTP';
                await sendEmailToNewUser(customerEmail, subject, bodyText);
                await setItem(customerEmail, otp.toString());
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    'message': 'OTP sent to email',
                    id: user.id
                }));
            }
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.resendOTP = async (req, res) => {
    try {

        if (!req.body.medium || !req.body.email) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        let user = null;
        if (req.body.medium.toLowerCase() === 'mobile') {
            user = await User.findOne({ email: req.body.email, deletedDate : null }).exec();
        } else {
            logger.info("Unsupported medium");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("MediumNotSupported", `Medium ${req.body.medium} is not supported. Please try again later`));
        }

        if (user) {
            let userName = '';
            const email = user.email;
            const resendOtpCount = user.resendOtpCount ?? 0;
            const currentTime = new Date();
            const otpTime = user.resendOtpTime ?? currentTime;
            const timeDiff = minutesDiff(currentTime, otpTime);
            if (resendOtpCount > 2 && timeDiff <= 1440) {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    'message': 'Please use the last otp you have received'
                }));
            } else if (timeDiff > 1440) {
                const otpData = { resendOtpCount: 0, resendOtpTime: null };
                await User.findOneAndUpdate({id: user.id}, {$set: otpData}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
            } else {
                const otpData = { resendOtpCount: parseInt(resendOtpCount + 1), resendOtpTime: new Date() };
                await User.findOneAndUpdate({ id: user.id }, { $set: otpData }, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
            }
            //Send email with an OTP
            const otp = makeid(4);
            let bodyText = '';
            if (user.profile) {
                const firstName = user.profile.get('firstName');
                const lastName = user.profile.get('lastName');
                userName = firstName;
                if (lastName) {
                    userName = firstName + ' ' + lastName;
                }
            }
            if (userName) {
                bodyText = `Hello ${userName}, <br/>Please use the verification code below for Kanban Hub app  <br/>` + otp + `<br/>`
                    + `If you did not initiate this request, someone may be trying to gain access to your account.<br/>`
                    + `If you need help, please write to support@test.com`;
            } else {
                bodyText = `Hello, <br/>Please use the verification code below for Kanban Hub app  <br/>` + otp + `<br/>`
                    + `If you did not initiate this request, someone may be trying to gain access to your account.<br/>`
                    + `If you need help, please write to support@test.com`;
            }
            const subject = 'IFAPT Hub OTP';
            await sendEmailToNewUser(email, subject, bodyText);
            await setItem(email, otp.toString());
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                'message': 'OTP sent to email',
                id: user.id
            }));
        } else {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `The user with ${req.body.medium} - ${req.body.key} is not registered with us`));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotSent", exception.message));
    }
}

exports.updatePassword = async (req, res) => {
    try {

        const type = req.body.type;
        if (!req.body.password) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        if (!req.body.confirm_password) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        if (req.body.password !== req.body.confirm_password) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Password mismatch"));
        }
        const loginId = req.user.id;
        const hashedPassword = await createPassword(req.body.password)
        if (type === 'forgot') {
            const user = await User.findOne({ email : req.body.email, deletedDate : null }).select('forgotOtpCount id roles profile');
            const forgotOtpCount = user.forgotOtpCount;
            await User.findOneAndUpdate({ id: user.id }, { $set: { password: hashedPassword, isPasswordUpdated : true, forgotOtpCount : parseInt(forgotOtpCount) +1, forgotOtpTime : new Date() } }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
            const authHeader = req.header('authorization');
            const jwtToken = await getJWTToken(authHeader);
            const deviceId = jwtToken.device??'';
            const userId = jwtToken.user.id??'';
            const appUser = await User.findOne({ id : userId, deletedDate : null }).select('id');
            const token = await generateToken({ user: { id: user.id, roles: user.roles }, device : deviceId, isLoggedIn: true });
/*
            await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: appUser._id, deletedDate : null }, { $set : { user: user._id, currentToken : token }});
*/
            let onBoardingStatus = (user?.roles?.indexOf('GUEST') == -1 && user?.profile) ? true : false;
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Password updated successfully",
                token,
                isOnboardingComplete: onBoardingStatus
            }));
        } else if (type === 'reset') {
            const user = await User.findOne({ email : req.body.email, deletedDate : null }).select('resetOtpCount resetOtpTime id');
            const resetOtpCount = user.resetOtpCount;
            await User.findOneAndUpdate({ id: user.id }, { $set: { password: hashedPassword, isPasswordUpdated : true, resetOtpCount : parseInt(resetOtpCount) +1, resetOtpTime : new Date() } }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Password updated successfully"
            }));
        }
        if (loginId) {
            let userData = await User.findOne({ id: loginId }).select('roles').exec();
            const userRoles = userData.roles;
            if (userRoles.indexOf('USER') === -1) {
                userRoles.push('USER');
            }
            const user = await User.findOneAndUpdate({ id: loginId }, { $set: { roles : userRoles, password: hashedPassword, isPasswordUpdated : true } }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
            const authHeader = req.header('authorization');
            const jwtToken = await getJWTToken(authHeader);
            const deviceId = jwtToken.device??'';
            const userId = jwtToken.user.id??'';
            const appUser = await User.findOne({ id : userId, deletedDate : null }).select('id');
            const token = await generateToken({ user: { id: user.id, roles: user.roles }, device : deviceId, isLoggedIn: true });
            await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: appUser._id, deletedDate : null }, { $set : { user: user._id, currentToken : token }});
            let onBoardingStatus = !!(user?.roles?.indexOf('GUEST') === -1 && user?.profile);
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Password updated successfully",
                token,
                isOnboardingComplete: onBoardingStatus
            }));
        } else {
            logger.info("User verification failed");
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", "JWT token is invalid"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", exception.message));
    }
}

exports.initGuestUser = async (req, res) => {
    try {

        if (!req.body.da) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        const today = new Date();
        const uniqueTime = Date.parse(today);
        uniqueTime / 1000;
        const random = makeid(2);
        const deviceId = uniqueTime+random+'-'+req.body.da;

        const appInstallation = {
            deviceArn: deviceId,
            deviceName: req.body.dn,
            os: req.body.os ? req.body.os : '',
            fcmToken: req.body.ft??null
        }
        const userToRegister = new User({
            id: getUuid(),
            appInstallations: [appInstallation]
        });
        logger.debug("Trying to register guest user");
        const userResp = await userToRegister.save();

        if (deviceId) {
            let deviceDeleteData = {
                deletedDate: new Date(),
                deletedBy: userResp.id
            }
            await AppInstallation.findOneAndUpdate({ deletedDate : null, deviceArn : deviceId }, { $set: deviceDeleteData }, { new: true, upsert: false, useFindAndModify: false }).exec();
        }

        const generatedToken = await generateToken({ user: { id: userResp.id, roles: userResp.roles }, device : deviceId });
        //add to app installation
        const appInstaReq = new AppInstallation({
            id: getUuid(),
            user: userResp._id,
            deviceArn: deviceId,
            deviceName: req.body.dn,
            os: req.body.os ? req.body.os : '',
            fcmToken: req.body.ft??null,
            post: req.body.post??false,
            chat: req.body.chat??false,
            fee_paid: req.body.fee_paid??false,
            alert: req.body.alert??false,
            project: req.body.project??false,
            connection: req.body.connection??false,
            currentToken: generatedToken,
            lastUpdatedDate: new Date(),
            deletedDate: null,
            createdBy: userResp.id
        });
        await appInstaReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Registration successful",
            t: generatedToken
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("GuestUserNotRegistered", exception.message));
    }
}

exports.onBoardUser = async (req, res) => {
    try {

        if (!req.n) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        let userReqObject = {
            modifiedDate: new Date(),
        }
        let userData = await User.findOne({ id: req.user.id }).select('roles').exec();
        const userRoles = userData.roles;
        if (userRoles.indexOf('USER') === -1) {
            userRoles.push('USER');
            userReqObject.roles = userRoles;
        }
        if (req.body.m) { userReqObject['meta'] = req.body.m; }
        const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: userReqObject }, { new: true, upsert: false, useFindAndModify: false }).exec();
        //update user profile
        const profileToUpdate = {
            firstName: req.body.n,
            dob: req.body.dob,
            countryCode: updatedUser.profile?.get('countryCode'),
            countryName: updatedUser.profile?.get('countryName')
        }
        await User.findOneAndUpdate({ id: req.user.id }, { $set: { profile: profileToUpdate } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        // Regenerating token, so if anything needs to be done can be easily done
        // Updating the token to db, so we make sure always the fresh token is used
        const authHeader = req.header('authorization');
        const jwtToken = await getJWTToken(authHeader);
        const deviceId = jwtToken.device??'';
        const generatedToken = await generateToken({ user: { id: updatedUser.id, roles: updatedUser.roles }, device : deviceId });
        const user = await User.findOneAndUpdate({ id: req.user.id }, { $set: { currentToken: generatedToken } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: user._id, deletedDate : null }, { $set : { currentToken : generatedToken }})
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "Onboard successful",
            t: generatedToken,
            i: user.id,
            r: user.roles
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UserNotRegistered", exception.message));
    }
}

exports.loginUser = async (req, res) => {
    try {

        if (!req.body.k || !req.body.t) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const noWhatsApp = req.body.noWhatsApp;
        let searchCriteria = { uId: req.body.k, type: req.body.t, deletedDate : null };
        if (req.body.t === 'MOBILE') {
            searchCriteria.mobile = await formatPhoneNumber(req.body.k);
            delete searchCriteria.uId;
        }
        const user = await User.findOne(searchCriteria).exec();
        if (user) {
            const loggedInId = req.user.id;
            const loggedInUserData = await User.findOne({ id: loggedInId });
            if (loggedInUserData) {
                await User.findOneAndUpdate({ id: user.id }, { $set: { guestId: loggedInUserData._id, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            }
            let onBoardingStatus = !!(user?.roles?.indexOf('GUEST') === -1 && user?.profile);
            if (!user.isActive) {
                logger.info("User is already deactivated by admin");
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalError", "User is deactivated. Please contact administrator"));
            }
            const authHeader = req.header('authorization');
            const jwtToken = await getJWTToken(authHeader);
            const deviceId = jwtToken.device??'';
            const token = await generateToken({ user: { id: user.id, roles: user.roles }, device : deviceId });
            await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: loggedInUserData._id, deletedDate : null }, { $set : { user: user._id, currentToken : token }});
            if (loggedInId !== user.id) {
                //if the role is GUEST
                if (!loggedInUserData.mobile) {
                    if (loggedInUserData?.roles?.indexOf('GUEST') !== -1) {
                        const dataToUpdate = {
                            deletedDate: new Date(),
                            deletedBy: req.user.id
                        }
                        await User.findOneAndUpdate({id: loggedInUserData.id}, {$set: dataToUpdate}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                    //await User.deleteOne({id: loggedInUserData.id });
                }
            }
            if (req.body.t === 'MOBILE') {
                let userName = '';
                const firstName = user.profile.get('firstName');
                const lastName = user.profile.get('lastName');
                userName = firstName;
                if (lastName) {
                    userName = firstName + ' ' + lastName;
                }

                let message = '';
                let sendMessageVal = '';
                if (noWhatsApp) {
                    await sendOtpToPhone(searchCriteria.mobile, userName);
                    message = 'OTP sent to phone';
                } else {
                    const whatsAppPhone = searchCriteria.mobile.slice(1);
                    const otp = makeid(4);
                    //const otp = 1234;
                    const orgName = 'SCHOOL';
                    if (userName) {
                        sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *`+orgName+`* App%0a%0a`+
                            `_"Find a group of people who challenge and inspire you."_`;
                    } else {
                        sendMessageVal = `Hi, *${otp}* is your OTP for *`+orgName+`* App.%0a%0a`+ `_"Find a group of people who challenge and inspire you._"`;
                    }

                    await setItem(searchCriteria.phoneNumber, otp.toString());
                    await sendMessage(whatsAppPhone, sendMessageVal);
                    message = 'OTP sent to your Whatsapp';
                }
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    message: message,
                    t: token,
                    te: user.terms,
                    i: user.id
                }));
            } else {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    m: "Login Successful",
                    t: token
                }));
            }
        }  else {
            logger.debug("User not found in datastore.");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUser", "User not found"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.sendOTP = async (req, res) => {
    try {

        if (!req.body.m || !req.body.k) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        let user = null;
        let keyToSearch = '';
        if (req.body.m.toLowerCase() === 'mobile') {
            keyToSearch = await formatPhoneNumber(req.body.k);
            user = await User.findOne({ mobile: keyToSearch }).exec();
        } else {
            logger.info("Unsupported medium");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("MediumNotSupported", `Medium ${req.body.m} is not supported. Please try again later`));
        }

        if (user) {
            let userName = '';
            const firstName = user.profile.get('firstName');
            const lastName = user.profile.get('lastName');
            userName = firstName;
            if (lastName) {
                userName = firstName + ' ' + lastName;
            }

            const noWhatsApp = req.body.noWhatsApp;
            let message = '';
            let sendMessageVal = '';
            if (noWhatsApp) {
                await sendOtpToPhone(keyToSearch, userName);
                message = 'OTP sent to '+req.body.medium;
            } else {
                const otp = makeid(4);
                //const otp = 1234;
                const orgName = 'SCHOOL';
                if (userName) {
                    sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *`+orgName+`* App%0a%0a`+ `_"Find a group of people who challenge and inspire you."_`;
                } else {
                    sendMessageVal = `Hi, *${otp}* is your OTP for *`+orgName+`* App%0a%0a`+ `_"Find a group of people who challenge and inspire you."_`;
                }
                await setItem(keyToSearch, otp.toString());
                message = 'OTP sent to your Whatsapp';
                const whatsAppPhone = keyToSearch.slice(1);
                await sendMessage(whatsAppPhone, sendMessageVal);
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: message
            }));
        } else {
            logger.error("User not found in datastore");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `The user with ${req.body.medium} - ${req.body.k} is not registered with us`));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotSent", exception.message));
    }
}

exports.verifyOtp = async (req, res) => {
    try {

        if (!req.body.m || !req.body.k || !req.body.o) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        if (req.body.t !== true) {
            logger.info("Please indicate that you accept the Terms and Conditions");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("AcceptTermsAndConditions", "Please indicate that you accept the Terms and Conditions"));
        }
        if (req.body.m.toLowerCase() === 'mobile') {
            logger.debug("Trying to validate OTP for mobile number");
            const mobile = await formatPhoneNumber(req.body.k);
            //const validationResult = await validateOtpToPhone(mobile, req.body.o);
            const validationResult = true;

            if (validationResult) {
                logger.debug("OTP validation successful");
                let userObject = {
                    reason: null,
                    deleteRequestDate: null,
                    deleteRequestUser: null,
                    isLoggedIn: true,
                    modifiedDate: new Date(),
                    terms: true
                }
                const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: userObject }, { new: true, upsert: false, useFindAndModify: false }).exec();
                let onBoardingStatus = !!(updatedUser?.roles?.indexOf('GUEST') === -1 && updatedUser?.profile);

                // Regenerating token for future use
                const authHeader = req.header('authorization');
                const jwtToken = await getJWTToken(authHeader);
                const deviceId = jwtToken.device??'';
                const token = await generateToken({ user: { id: updatedUser.id, roles: updatedUser.roles }, device : deviceId });
                const user = await User.findOneAndUpdate({ id: req.user.id }, { $set: { currentToken: token } }, { new: true, upsert: false, useFindAndModify: false }).exec();
                //update app installation user data
                await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: user._id, deletedDate : null }, { $set : { currentToken : token }})

                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    m: "Validation Successful",
                    t: token,
                    ioc: onBoardingStatus,
                    i: user.id,
                    r: user.roles,
                    ai: user.appInstallations
                }));
            } else {
                logger.info("OTP validation unsuccessful");
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotVerified", "Validation Unsuccessful"));
            }
        }
        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("OTPNotVerified", `OTP for ${req.body.m} - ${req.body.k} could not be verified with us`));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotVerified", exception.message));
    }
}

function makeid(length) {
    let result = [];
    const characters = '123456789';
    const charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result.push(characters.charAt(Math.floor(Math.random() *
            charactersLength)));
    }
    return result.join('');
}

exports.logoutUser = async (req, res) => {
    try {

        const user = await User.findOne({ id: req.user.id }).exec();
        if (user) {
            logger.debug("Valid user found in datastore");
            // Update current user to logged out
            await User.findOneAndUpdate({ id: req.user.id }, { $set: { isLoggedIn: false, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Logout Successful",
                i: user.id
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

exports.deleteAccount = async (req, res) => {
    try {
        /*return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            isStatic: true,
            m: 'OTP sent to your Whatsapp',
            i: '4543ewtewrt-5675687'
        }));*/
        const userId = req.user.id;
        const user = await User.findOne({ id: userId }).select('id phoneNumber profile').exec();

        if (user) {
            let userName = '';
            const firstName = user.profile?.get('firstName');
            const lastName = user.profile?.get('lastName');
            userName = firstName;
            if (lastName) {
                userName = firstName + ' ' + lastName;
            }

            const phone = await formatPhoneNumber(user.phoneNumber);
            const message = 'OTP sent to your Whatsapp';
            let whatsAppPhone = await formatPhoneNumber(user.phoneNumber);
            whatsAppPhone = whatsAppPhone.slice(1);
            const otp = makeid(4);
            const orgData = await Organization.findOne({id: req.user.orgId}).select('name');
            const orgName = orgData.name;

            const sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *`+orgName+`* App`;
            await setItem(phone, otp.toString());
            await sendMessage(whatsAppPhone, sendMessageVal);
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: message,
                i: user.id
            }));
        } else {
            logger.error("User not found in datastore");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `The user with ${user.phoneNumber} is not registered with us`));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotSent", exception.message));
    }
}

exports.deleteAccountSubmit = async (req, res) => {
    try {
        /*return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            isStatic: true,
            m: "Logout Successful",
            i: '435436346-435345'
        }));*/
        if (!req.body.r || !req.body.o) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        logger.debug("Trying to validate OTP for mobile number");
        const user = await User.findOne({ id: req.user.id }).select('id phoneNumber');
        const validationResult = await validateOtpToPhone(user.phoneNumber, req.body.o);

        if (validationResult) {
            await User.findOneAndUpdate({ id: req.user.id }, {
                $set: {
                    isLoggedIn: false,
                    deleteRequestDate: new Date(),
                    reason: req.body.r,
                    deleteRequestUser: req.user.id
                }
            }, { new: true, upsert: false, useFindAndModify: false }).exec();
            await AppInstallation.findOneAndUpdate( { user : user._id, deletedDate : null }, {
                $set: {
                    deletedDate: new Date(),
                    deletedBy: req.user.id
                }
            }, { new: true, upsert: false, useFindAndModify: false }).exec();

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Logout Successful",
                i: user.id
            }));
        } else {
            logger.info("OTP validation unsuccessful");
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotVerified", "Validation Unsuccessful"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotVerified", exception.message));
    }
}

function minutesDiff(dateTimeValue2, dateTimeValue1) {
    var differenceValue =(dateTimeValue2.getTime() - dateTimeValue1.getTime()) / 1000;
    differenceValue /= 60;
    return Math.abs(Math.round(differenceValue));
}
