const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../../modules/f12-node-user-app/utils/response-util');
const { sendOtpToPhone, validateOtpToPhone, sendMessage } = require('../../../../../modules/f12-node-user-app/utils/notification-util');
const { Logger } = require('../../../../../modules/f12-node-user-app/utils/logger');
const { formatPhoneNumber, generateToken, getJWTToken } = require('../../../../../modules/f12-node-user-app/utils/token-util');
const User = require('../../../../f12-node-user-app/models/User');
const AppInstallation = require("../../../../f12-node-user-app/models/AppInstallation");
const OrganizationMemberLink = require("../../../models/OrganizationMemberLink");
const Organization = require("../../../models/Organization");
const {setItem} = require("../../../../../modules/f12-node-user-app/utils/cache");
const { sendEmails } = require('../../../library/organization');
const logger = new Logger(process.env.LOG_LEVEL);
const { sendEmailToUser } = require('../../../../../controllers/notification');

exports.loginUser = async (req, res) => {
    try {

        if (!req.body.oi) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("NoAssociation", "The requested body is invalid, Association is missing."));
        }
        if (!req.body.k || !req.body.t) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const noWhatsApp = req.body.noWhatsApp;
        const io = req.body.io;
        let searchCriteria = { uId: req.body.k, deletedDate : null };
        if (req.body.t === 'MOBILE') {
            searchCriteria.phoneNumber = await formatPhoneNumber(req.body.k);
            delete searchCriteria.uId;
        }
        const it = req.body.it;

        const user = await User.findOne(searchCriteria).exec();
        if (user) {
            if (!user.isActive) {
                logger.info("User is already deactivated by admin");
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalError", "User is deactivated. Please contact administrator"));
            }
           /* const authHeader = req.header('authorization');
            const jwtToken = await getJWTToken(authHeader);
            const deviceId = jwtToken.device??'';*/
            const token = await generateToken({ user: { orgId: req.body.oi, id: user.id, roles: user.roles } });

            if (req.body.t === 'MOBILE') {
                let userName = '';
                const firstName = user.get('firstName');
                const lastName = user.get('lastName');
                userName = firstName;
                if (lastName) {
                    userName = firstName + ' ' + lastName;
                }
                const order = {lastUpdatedDate: -1};
                const orgMember = await OrganizationMemberLink.findOne({
                    orgId: req.body.oi,
                    user: user._id,
                    status: 'ACTIVE',
                    deletedDate: null
                }).select('orgId role').sort(order);
                const organizationId = orgMember?.orgId;
                const role = orgMember?.role;
                if (!organizationId) {
                    return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You are not associated with this organization`));
                }
                if (io) {
                    if (!role.includes('OFFICE_STAFF')) {
                        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You have no access to login`));
                    }
                } else {
                    if (it && !role.includes('TEACHER')) {
                        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You have no access to login`));
                    }
                    if (!it && !role.includes('PARENT')) {
                        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You have no access to login`));
                    }
                }

                let message = '';
                let sendMessageVal = '';
                if (noWhatsApp) {
                    await sendOtpToPhone(searchCriteria.phoneNumber, userName);
                    message = 'OTP sent to phone';
                } else {
                    const whatsAppPhone = searchCriteria.phoneNumber.slice(1);
                    const otp = makeid(4);
                    //const otp = 1234;
                    let orgName = process.env.ORG_NAME;
                    const orgData = await Organization.findOne({ id: req.body.oi }).select('name');
                    orgName = orgData.name;
                    if (userName) {
                        sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *`+orgName+`* App%0a%0a`;
                        //`_"Find a group of people who challenge and inspire you, spend a lot of time with them, and it will change your life."_`;
                    } else {
                        sendMessageVal = `Hi, *${otp}* is your OTP for *`+orgName+`* App.%0a%0a`+ `_"Find a group of people who challenge and inspire you, spend a lot of time with them, and it will change your life._"`;
                        sendMessageVal = `Hi, *${otp}* is your OTP for *`+orgName+`* App.%0a%0a`;
                    }

                    await setItem(searchCriteria.phoneNumber, otp.toString());
                    await sendMessage(whatsAppPhone, sendMessageVal);
                    message = 'OTP sent to your Whatsapp';
                }
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    m: message,
                    t: token,
                    token,
                    te: user.terms,
                    i: user.id
                }));
            } else {
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    m: "Login Successful",
                    token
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
            user = await User.findOne({ phoneNumber: keyToSearch }).exec();
        } else {
            logger.info("Unsupported medium");
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("MediumNotSupported", `Medium ${req.body.m} is not supported. Please try again later`));
        }

        if (user) {
            let userName = '';
            const firstName = user.get('firstName');
            const lastName = user.get('lastName');
            userName = firstName;
            if (lastName) {
                userName = firstName + ' ' + lastName;
            }
            const order = { lastUpdatedDate: -1 };
            const orgMember = await OrganizationMemberLink.findOne({ user: user._id, status : 'ACTIVE', deletedDate : null }).select('orgId').sort(order);
            const organizationId = orgMember?.orgId;
            if (!organizationId) {
                return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You are not associated with any organization`));
            }

            const noWhatsApp = req.body.noWhatsApp;
            let message = '';
            let sendMessageVal = '';
            if (noWhatsApp) {
                await sendOtpToPhone(keyToSearch, userName);
                message = 'OTP sent to '+req.body.m;
            } else {
                const otp = makeid(4);
                //const otp = 1234;
                const orgData = await Organization.findOne({ id: req.body.oi }).select('name');
                const orgName = orgData.name;
                if (userName) {
                    sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *`+orgName+`* App%0a%0a`+ `_"Find a group of people who challenge and inspire you, spend a lot of time with them, and it will change your life."_`;
                } else {
                    sendMessageVal = `Hi, *${otp}* is your OTP for *`+orgName+`* App%0a%0a`+ `_"Find a group of people who challenge and inspire you, spend a lot of time with them, and it will change your life."_`;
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
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `The user with ${req.body.m} - ${req.body.k} is not registered with us`));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotSent", exception.message));
    }
}

exports.verifyOtp = async (req, res) => {
    try {

        const orgId = req.body.oi;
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
            const phoneNumber = await formatPhoneNumber(req.body.k);
            //const validationResult = await validateOtpToPhone(phoneNumber, req.body.o);
            const validationResult = true;

            if (validationResult) {
                logger.debug("OTP validation successful");
                let userObject = {
                    reason: null,
                    deleteRequestDate: null,
                    deleteRequestUser: null,
                    isLoggedIn: true,
                    modifiedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                    terms: true
                }
                const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: userObject }, { new: true, upsert: false, useFindAndModify: false }).exec();
                let onBoardingStatus = !!(updatedUser?.roles?.indexOf('GUEST') === -1 && updatedUser?.profile);

                //get organization
                const userData = await User.findOne({ id: req.user.id }).select('id').exec();
                const order = { lastUpdatedDate: -1 };

                const isOrgSpecific = process.env.IS_ORG_SPECIFIC;
                let organizationId = '';
                let orgMember = {};
                if (isOrgSpecific === '1') {
                    orgMember = await OrganizationMemberLink.findOne({
                        orgId: orgId,
                        user: userData._id,
                        status: 'ACTIVE',
                        deletedDate: null
                    }).select('orgId role').sort(order);
                    organizationId = orgMember?.orgId;
                    if (!organizationId) {
                        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("UserNotFound", `You are not associated with this organization`));
                    }
                } else {
                    orgMember = await OrganizationMemberLink.findOne({
                        user: userData._id,
                        status: 'ACTIVE',
                        deletedDate: null
                    }).select('orgId role').sort(order);
                    organizationId = orgMember?.orgId;
                    if (!organizationId) {
                        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                            message: "You are not associated with any Organization"
                        }));
                    }
                }

                // Regenerating token for future use
                const authHeader = req.header('authorization');
                const jwtToken = await getJWTToken(authHeader);
                const deviceId = jwtToken.device??'';
                const token = await generateToken({ user: { orgId: organizationId, id: updatedUser.id, roles: updatedUser.roles }, device : deviceId });
                const user = await User.findOneAndUpdate({ id: req.user.id }, { $set: { currentToken: token } }, { new: true, upsert: false, useFindAndModify: false }).exec();
                //update app installation user data
                await AppInstallation.findOneAndUpdate({ deviceArn : deviceId, user: user._id, deletedDate : null }, { $set : { currentToken : token }})
                const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    m: "Validation Successful",
                    token,
                    t: token,
                    ioc: onBoardingStatus,
                    i: user.id,
                    n: name,
                    r: user.roles,
                    or: orgMember.role,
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
            const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: { isLoggedIn: false, modifiedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)) } }, { new: true, upsert: false, useFindAndModify: false }).exec();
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

exports.submit = async (req, res) => {
    try {

        if (!req.body.name || !req.body.email) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const name = req.body.name;
        const email = req.body.email;
        const org = req.body.association;
        const phone = req.body.phone;
        const comments = req.body.comments;
        const bodyText = `Hello <br><br>
        Name : ${name}<br><br>
        Email : ${email}<br><br>
        Association : ${org}<br><br>
        Phone : ${phone}<br><br>
        Comments : ${comments}`;
        const subject = 'Contact Us Form';
        await sendEmailToUser('dhamu@f12technologies.com', subject, bodyText);
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "Sent successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}
