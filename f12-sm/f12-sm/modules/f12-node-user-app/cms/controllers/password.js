const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const User = require("../../models/User");
const { Logger } = require("../../utils/logger");
const { createPassword, getUuid } = require('../../utils/database-util');
const { generateToken, formatPhoneNumber} = require('../../utils/token-util');
const logger = new Logger(process.env.LOG_LEVEL);
const jwt = require('jsonwebtoken');
const { getFileUrl, getAllFilesOfUser, totalFileSizeByUser } = require("../../utils/image-upload-service");
const File = require("../../../../models/File");
const {sendMessage} = require("../../utils/notification-util");

exports.userPasswordRequest = async (req, res) => {
    try {

        if (!req.body.m) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const mob = await formatPhoneNumber(req.body.m);
        const user = await User.findOne({ mobile: mob, roles: { $in: ['ADMIN', 'SUPER_ADMIN', 'STAFF', 'TEACHER'] }, isActive: true }).exec();
        if (user) {
            // Regenerating token for future use
            let validUntil = new Date();
            validUntil.setDate(validUntil.getDate() + 1);
            const token = await generateToken({ user: { id: user.id, validUntil: validUntil } });
            const oneTimeLink = `https://${req.headers['host']}/forgot/password?token=${token}`;
            const bodyText = `Hello ${user.profile.get('firstName')}, <br/>Looks like you've forgotten your password to the System.<br><br>
          You can reset your password by clicking on this link ${oneTimeLink}
          Please contact admin in case of any queries.<br>Thank you!`;
            const whatsAppPhone = mob.slice(1);
            await sendMessage(whatsAppPhone, bodyText);

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Email sent Successfully"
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

exports.resetPassword = async (req, res) => {
    try {

        if (!req.body.p) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        // We will receive a jwt token here. The token contains userId and validity
        const verifiedToken = jwt.verify(req.body.t, process.env.TOKEN_SECRET);
        if (verifiedToken && verifiedToken.user) {
            const userToVerify = verifiedToken.user;
            const now = new Date();
            const validDate = new Date(userToVerify?.validUntil);
            if (validDate > now) {
                logger.debug("Valid token received and valid time check done");
                const hashedPassword = await createPassword(req.body.p)
                await User.findOneAndUpdate({ id: userToVerify?.id }, { $set: { password: hashedPassword } }, { new: true, upsert: false, useFindAndModify: false }).exec();
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse("Password updated successfully"));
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

exports.changePassword = async (req, res) => {
    try {

        if (!req.body.np || !req.body.cp) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        if (req.body.np !== req.body.cp) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("PasswordMismatch", "New password and Confirm password must be same"));
        }

        const userId = req.body.i;
        if (userId) {
            const userToVerify = verifiedToken.user;
            const hashedPassword = await createPassword(req.body.np);
            await User.findOneAndUpdate({id: userToVerify?.id}, {$set: {password: hashedPassword}}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
            //@Todo - Send whatsapp message
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Password updated successfully"
            }));
        } else {
            logger.info("User verification failed");
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", "User is invalid"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("VerificationFailed", exception.message));
    }
}
