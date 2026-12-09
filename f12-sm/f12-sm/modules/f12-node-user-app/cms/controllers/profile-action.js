const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const User = require('../../models/User');
const { Logger } = require('../../utils/logger');
const { formatPhoneNumber, generateToken, getJWTToken} = require('../../utils/token-util');
const { sendOtpToPhone, validateOtpToPhone, sendMessage } = require('../../utils/notification-util');
const AppInstallation = require("../../models/AppInstallation");
const {setItem} = require("../../utils/cache");
const logger = new Logger(process.env.LOG_LEVEL);

exports.deactivateUser = async (req, res) => {
    try {
        const userId = req.params.userId;
        let updatedUser = await User.findOneAndUpdate({ id: userId }, { $set: { isActive: false, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        if (!updatedUser) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("ActionNotCompleted", "User could not be found"));
        }
        logger.debug("User deactivated successfully");
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: "User deactivated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ActionNotCompleted", exception.message));
    }
}

exports.activateUser = async (req, res) => {
    try {
        const userId = req.params.userId;
        let updatedUser = await User.findOneAndUpdate({ id: userId }, { $set: { isActive: true, modifiedDate: new Date() } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        if (!updatedUser) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("ActionNotCompleted", "User could not be found"));
        }
        logger.debug("User activated successfully");
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: "User activated successfully"
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ActionNotCompleted", exception.message));
    }
}

exports.reportProfile = async (req, res) => {
    try {



    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ActionNotCompleted", exception.message));
    }
}

exports.getAllReportedProfiles = async (req, res) => {
    try {



    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ReportsNotRetrieved", exception.message));
    }
}

exports.disableProfileByReportId = async (req, res) => {
    try {



    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ReportNotRetrieved", exception.message));
    }
}

exports.getReportedProfileById = async (req, res) => {
    try {



    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ReportsNotRetrieved", exception.message));
    }
}

exports.changeMobileNumber = async (req, res) => {
    try {

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "OTP sent successfully",
            // token
        }));

        const formattedPhoneNumber = await formatPhoneNumber(req.body.k);
        if (!formattedPhoneNumber) {
            logger.info("Phone number could not be empty");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidBody", "Invalid request body"));
        }
        const existingUser = await User.findOne({ phoneNumber: formattedPhoneNumber, 'id': { '$ne': req.user.id }});
        if (existingUser) {
            logger.info("User with same mobile number already exists");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidNumber", "User with the same mobile number already exists"));
        }
        const userData = await User.findOne({ id: req.user.id });
        let userName = '';
        const firstName = userData.profile.get('firstName');
        const lastName = userData.profile.get('lastName');
        userName = firstName;
        if (lastName) {
            userName = firstName + ' ' + lastName;
        }
        const otp = makeid(4);
        //const otp = 1234;
        let sendMessageVal = '';
        if (userName) {
            sendMessageVal = `Hi ${userName},%0a*${otp}* is your OTP for *School* App`;
        } else {
            sendMessageVal = `Hi, *${otp}* is your OTP for *School* App`;
        }

        await setItem(formattedPhoneNumber, otp.toString());
        const whatsAppPhone = formattedPhoneNumber.slice(1);
        await sendMessage(whatsAppPhone, sendMessageVal);
        // Regenerating token for future use
        //  const token = await generateToken({ user: { id: updatedUser.id, roles: updatedUser.roles } });
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "OTP sent successfully",
            // token
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ActionNotCompleted", exception.message));
    }
}

exports.inviteFriend = async (req, res) => {
    // TODO:
}

exports.verifyUpdatePhoneOtp = async (req, res) => {
    try {

        if (!req.body.m || !req.body.k || !req.body.o) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        if (req.body.m.toLowerCase() === 'mobile') {
            logger.debug("Trying to validate OTP for mobile number");
            const phoneNumber = await formatPhoneNumber(req.body.k);
            const validationResult = await validateOtpToPhone(phoneNumber, req.body.o);

            if (validationResult) {
                logger.debug("OTP validation successful");
                const updatedUser = await User.findOneAndUpdate({ id: req.user.id }, { $set: { phoneNumber: phoneNumber, isLoggedIn: true, modifiedDate: new Date(), countryCode: req.body.countryCode, countryName: req.body.countryName } }, { new: true, upsert: false, useFindAndModify: false }).exec();

                // Regenerating token for future use
                const authHeader = req.header('authorization');
                const jwtToken = await getJWTToken(authHeader);
                const deviceId = jwtToken.device??'';
                const token = await generateToken({ user: { id: updatedUser.id, roles: updatedUser.roles }, device : deviceId });
                const userItem = await User.findOneAndUpdate({ id: req.user.id }, { $set: { currentToken: token } }, { new: true, upsert: false, useFindAndModify: false }).exec();
                await AppInstallation.findOneAndUpdate({ user: userItem._id, deletedDate : null }, { $set : { currentToken : token }})
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    message: "Validation Successful",
                    token
                }));
            } else {
                logger.info("OTP validation unsuccesful");
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("OTPNotVerified", "Validation Unsuccessful"));
            }
        }
        return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("OTPNotVerified", `OTP for ${req.body.medium} - ${req.body.key} could not be verified with us`));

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
