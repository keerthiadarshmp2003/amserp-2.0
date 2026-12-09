const User = require("../../f12-node-user-app/models/User");
const {RESPONSE_CODES, createErrorResp} = require(".././../f12-node-user-app/utils/response-util");
const OrganizationMemberLink = require("../models/OrganizationMemberLink");
const {getUuid} = require(".././../f12-node-user-app/utils/database-util");
const { Logger } = require('.././../f12-node-user-app/utils/logger');
const { getJWTToken, generateToken, formatPhoneNumber } = require("../../f12-node-user-app/utils/token-util");
const logger = new Logger(process.env.LOG_LEVEL);
const AWS = require("aws-sdk");
const Organization = require("../models/Organization");
const Role = require("../../f12-node-user-app/models/Role");

async function addMember(orgId, mobile, firstName, userId, role, region, hashedPassword, email, address) {

    try {

        if (!mobile || !firstName) {
            logger.info("User Required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUser", "Admin user required"));
        }
        let orgLink = {};
        let userData = await User.findOne({ phoneNumber: await formatPhoneNumber(mobile) }).select('id').exec();
        if (userData) {
            orgLink = await OrganizationMemberLink.findOne({
                orgId: orgId,
                user: userData._id
            }).select('id role deletedDate').exec();
        }

        if (orgLink && orgLink.deletedDate && userData) {
            //UPDATE USER DATA WITH NEW INFO
            role = role.toUpperCase();
            await User.findOneAndUpdate({id: userData.id}, {
                $set: {
                    address: address,
                    password: hashedPassword,
                    role: ['USER'],
                    email: email,
                    firstName: firstName,
                    phoneNumber: await formatPhoneNumber(mobile)
                }
            }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        } else {
            if (!userData) {
                role = role.toUpperCase();
                userData = await saveUser(mobile, firstName, ['USER'], userId, hashedPassword, email, address);
            }
        }
        let result = {};
        orgLink = await OrganizationMemberLink.findOne({
            orgId: orgId,
            deletedDate : null,
            user: userData._id
        }).select('id role deletedDate').exec();
        if (orgLink) {
            result = {
                m: "Association member already exists",
                i: orgId,
                mli: orgLink.id,
                ui: userData.id,
                e: true
            }
           /*
            const roles = orgLink.role;
            if (roles.indexOf(role) === -1) {
                roles.push(role);
                result.nr = true;
                await OrganizationMemberLink.findOneAndUpdate({ id: orgLink.id }, { $set: { role: roles } }, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
            }*/

        } else {
            const roles = await Role.findOne({ reference : role }).select('id reference');
            const roleRef = roles?.reference??role;
            const roleIds = roles?.id;
            const orgLinkReq = new OrganizationMemberLink({
                id: getUuid(),
                createdDate: new Date(),
                createdBy: userId,
                uId: makeid(6),
                role: [roleRef]??['ADMIN'],
                roleId: [roleIds],
                orgId: orgId,
                user: userData._id,
                status: 'ACTIVE',
                region: region
            });
            orgLink = await orgLinkReq.save();
            result = {
                m: "Association member created successfully",
                i: orgId,
                mli: orgLink.id,
                ui: userData.id,
                e: false
            }
        }
        return result;

    } catch (exception) {
        return null;
    }
}

async function addMemberToAssociation(orgId, mobile, firstName, userId, note) {

    try {
        if (!mobile || !firstName) {
            logger.info("User Required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUser", "Admin user required"));
        }

        let userData = await User.findOne({ mobile: await formatPhoneNumber(mobile) }).select('id').exec();
        if (!userData) {
            userData = await saveUser(mobile, firstName, ['USER'], userId);
        }

        let  result = {
            message: "Association member already exists",
            id: orgId,
            userId: userData.id,
            exist: true
        }
        return result;

    } catch (exception) {
        return null;
    }
}

async function editMember(memberLinkId, userId, role) {

    try {

        if (!memberLinkId) {
            logger.info("User Required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidUser", "Admin user required"));
        }

        let existOrgLink = await OrganizationMemberLink.findOne({
            id: memberLinkId,
            status: 'ACTIVE',
            deletedDate: null
        }).populate('user').select('id orgId').exec();

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: userId
        }
        if (role) {
            const roles = await Role.findOne({ reference : role }).select('id reference');
            const roleRef = roles?.reference??role;
            const roleIds = roles?.id;
            dataToUpdate['role'] = roleRef;
            dataToUpdate['roleId'] = roleIds;
        }

        await OrganizationMemberLink.findOneAndUpdate({id: existOrgLink.id}, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        return {
            message: "Association member updated successfully"
        }

    } catch (exception) {
        return null;
    }
}

async function saveUser(mobile, firstName, role, userId, password = '', email = '', address = '')
{
    const userReq = new User({
        id: getUuid(),
        password: password,
        email: email,
        address: address,
        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
        createdBy: userId,
        phoneNumber: await formatPhoneNumber(mobile),
        roles: role,
        type: 'MOBILE',
        firstName: firstName
    });
    return await userReq.save();
}

async function checkUser(mobile) {

    try {
        let result = {};
        if (!mobile) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        mobile = '+'+mobile;
        const user = await User.findOne({ phoneNumber: await formatPhoneNumber(mobile) }).select('id firstName mobile phoneNumber').exec();
        if (user) {
            const firstName = user.firstName;
            result = {
                i: user.id,
                ui: user._id,
                n: firstName,
                m: user.phoneNumber
            };
        }

        return result;
    } catch (exception) {
        return null;
    }
}

async function switchOrganization(orgId, userId) {

    try {
        if (!orgId) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }

        const user = await User.findOne({ id: userId }).select('id roles').exec();
        const authHeader = req.header('authorization');
        const jwtToken = await getJWTToken(authHeader);
        const deviceId = jwtToken.device??'';
        const token = await generateToken({ user: { orgId: orgId, id: user.id, roles: user.roles }, device : deviceId });

        await User.findOneAndUpdate({ id: userId }, { $set: { currentToken: token } }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return true;
    } catch (exception) {
        return false;
    }
}

async function getOrgMemberRole(orgId, userId) {

    try {
        if (!orgId) {
            logger.info("Invalid request body");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "The requested body is invalid"));
        }
        const orgMemberData = await OrganizationMemberLink.findOne({ orgId : orgId, status : 'ACTIVE', deletedDate : null, user : userId }).select('role');

        return orgMemberData.role;
    } catch (exception) {
        return null;
    }
}

async function sendEmails(email, subject, content) {
    try {

        const ses = new AWS.SES({apiVersion: "2010-12-01"});
        const params = {
            Destination: {
                ToAddresses: [email] // Email address/addresses that you want to send your email
            },
            Message: {
                Body: {
                    Html: {
                        // HTML Format of the email
                        Charset: "UTF-8",
                        Data:
                        content
                    },
                    Text: {
                        Charset: "UTF-8",
                        Data: subject
                    }
                },
                Subject: {
                    Charset: "UTF-8",
                    Data: subject
                }
            },
            Source: process.env.SENDER_EMAIL_ID
        };

        //For Sender
        const params1 = {
            Destination: {
                ToAddresses: ['f12.general@gmail.com'] // Email address/addresses that you want to send your email
            },
            Message: {
                Body: {
                    Html: {
                        Charset: "UTF-8",
                        Data: content
                    },
                    Text: {
                        Charset: "UTF-8",
                        Data: subject
                    }
                },
                Subject: {
                    Charset: "UTF-8",
                    Data: subject
                }
            },
            Source: 'f12.general@gmail.com'
        };

        const sendEmailReceiver = ses.sendEmail(params).promise();
        const sendEmailSender = ses.sendEmail(params1).promise();

        sendEmailReceiver
            .then(data => {
                console.log("email submitted to SES", data);
                sendEmailSender.then(data => {
                    console.log("email submitted to SES", data);
                    res.status(200).send({
                        message: 'Message send successfully !'
                    })
                }).catch(error => {
                    console.log(error);
                    res.status(404).send({
                        message: 'Failed to send !'
                    })
                });
            })
            .catch(error => {
                console.log(error);
                res.status(404).send({
                    message: 'Failed to send !'
                })
            });
    } catch (exception) {
        console.log(exception.message);
        return false;
    }
}

async function sendEmailToUser(email, subject, content) {
    if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
        console.log(`[LOCAL MOCK] SparkPost email skipped for ${email} (subject: ${subject})`);
        return true;
    }
    try {

        const SparkPost = require('sparkpost');
        const sparky = new SparkPost('d3f4e8438735d438f893bb3f4b5b3052ff25864d');
        const emailData = {
            "recipients": [
                {
                    "address": {
                        "email": email
                    }
                },
                {
                    "address": {
                        "email": "f12.common@gmail.com",
                        "header_to": email
                    }
                }
            ],
            "content": {
                //"from": "info@noreply.xpressdots.com",
                "from": "noreply.clubzapp.com",
                subject: subject,
                html: content,
            }
        }
        sparky.transmissions.send(emailData)
            .then(data => {
                console.log('Email sent successfully!');
                console.log(data);
            })
            .catch(err => {
                console.error('Error sending email:');
                console.error(err);
            });
    } catch (exception) {
        console.log(exception.message);
        return false;
    }
}

async function getLanguage(orgId) {

    try {
        if (!orgId) {
            logger.info("User Required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidAssociation", "Association Not Found"));
        }
        const orgData = await Organization.findOne( { id : orgId, deletedDate : null }).select('id language');
        const language = orgData.language.split(',');

        return language;

    } catch (exception) {
        return null;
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

module.exports.addMember = addMember;
module.exports.makeid = makeid;
module.exports.editMember = editMember;
module.exports.saveUser = saveUser;
module.exports.checkUser = checkUser;
module.exports.switchOrganization = switchOrganization;
module.exports.getOrgMemberRole = getOrgMemberRole;
module.exports.sendEmails = sendEmails;
module.exports.addMemberToAssociation = addMemberToAssociation;
module.exports.getLanguage = getLanguage;
module.exports.sendEmailToUser = sendEmailToUser;
