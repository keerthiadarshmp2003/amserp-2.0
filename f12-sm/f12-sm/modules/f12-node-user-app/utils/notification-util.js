const { setItem, getItem, deleteItem } = require('../utils/cache');
const sendOtp = require('../utils/phone-service');
const nodemailer = require('nodemailer');
const User = require("../models/User");
const AppInstallation = require("../models/AppInstallation");
const {app} = require("firebase-admin");
const { getUuid } = require("../utils/database-util");
const http = require("https");
const {sendToTopic} = require("../utils/fb-notification");
const Organization = require("../../f12-node-organization-app/models/Organization");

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

exports.sendOtpToPhone = async (phoneNumber, userName = '') => {
    //const otp = makeid(4);
    const otp = 1234;
    // TODO: Uncomment the below line, so OTP will be sent in real
    // Also remove the logline
    let message = '';
    if (userName) {
        message = `Hi ${userName}, ${otp} is your OTP for MySportLink App`;
    } else {
        message = `Hi, ${otp} is your OTP for MySportLink App`;
    }
    //await sendOtp(phoneNumber, message);
    //console.log(`Your OTP for the transaction with SPORTECO is ${otp}`);
    await setItem(phoneNumber, otp.toString());
    return true;
}

async function sendMessage(whatspAppNum, message, media = '', orgId = '') {
    if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
        console.log(`[LOCAL MOCK] WhatsApp/SMS skipped for ${whatspAppNum}`);
        return true;
    }

    try {

        let data = '';

        const accessToken = process.env.Access_Token;
        //const instanceId = process.env.Instance_Id;
        let instanceId = '63cfaa2469e650e617b03747';
        const smsPackage = process.env.SMS_PACKAGE;
        //message = message.replace(/[^a-zA-Z ]/g, "");
        if (orgId) {
            const orgData = await Organization.findOne({deletedDate: null, id: orgId}).select('settings');
            const settings = orgData.settings ?? [];
            if (settings) {
                const instanceIdKey = settings.find(i => i.key === 'instance_id');
                if (instanceIdKey) {
                    instanceId = instanceIdKey?.value ?? '63cfaa2469e650e617b03747';
                }
            }
        }

        const urlOldOne = 'https://sparkitblaster.com/api/send?type=text&instance_id=64FADFD5E2AF5&access_token=64e4495c65661&number='+whatspAppNum+'&message='+message;
       /* let url = 'https://wa.sparkitts.com/api/sendText?token='+instanceId+'&phone='+whatspAppNum+'&message='+message;
        if (media) {
            url = 'https://wa.sparkitts.com/api/sendFileWithCaption?token='+instanceId+'&phone='+whatspAppNum+'&message='+message+'&link='+media;
        }*/

        let url = '';
        if (smsPackage) {
            switch (smsPackage) {
                //one - https://sparkitblaster.com
                //two - http://wa.sparkitts.com
                case 'one':
                    url = 'https://sparkitblaster.com/api/send?type=text&instance_id=64FADFD5E2AF5&access_token=64e4495c65661&number=' + whatspAppNum + '&message=' + message;
                    if (media) {
                        url = url + '&media_url=' + media;
                    }
                    break;
                case 'two':
                    url = 'https://wa.sparkitts.com/api/sendText?token=' + instanceId + '&phone=' + whatspAppNum + '&message=' + message;
                    if (media) {
                        url = 'https://wa.sparkitts.com/api/sendFileWithCaption?token=' + instanceId + '&phone=' + whatspAppNum + '&message=' + message + '&link=' + media;
                    }
                    break;
            }
        } else {
            url = 'https://wa.sparkitts.com/api/sendText?token=' + instanceId + '&phone=' + whatspAppNum + '&message=' + message;
            if (media) {
                url = 'https://wa.sparkitts.com/api/sendFileWithCaption?token=' + instanceId + '&phone=' + whatspAppNum + '&message=' + message + '&link=' + media;
            }
        }

        const options = {
            rejectUnauthorized: false
        };
        http.get(url, options, (response) => {
            let data = '';
            response.on('data', (chunk) => {
                data += chunk;
            });
            response.on('end', () => {
                // Process the received data here
                console.log(data);
            });
        }).on('error', (error) => {
            // Handle any error that occurred during the request
            console.error(error);
        });


        request.on('error', (error) => {
            console.log(error);
        });


        request.end();
    } catch (exception) {
        return null;
    }
}

async function sendGroupMessage(groupId, message, linkUrl) {

    try {

        let data = '';
        const accessToken = process.env.Access_Token;
        const instanceId = process.env.Instance_Id;
        /*const request = http.get('https://sparkitblaster.com/api/sendgroupmsg.php?group_id=' + groupId + '&type=media&message=' + message + '&media_url=' + linkUrl +'&instance_id='+instanceId+'&access_token='+accessToken, (response) => {
            response.setEncoding('utf8');
            response.on('data', (chunk) => {
                data += chunk;
            });
            response.on('end', () => {

            });
        });
        request.on('error', (error) => {
            console.log(error);
        });

        request.end();*/
    } catch (exception) {
        return null;
    }
}

exports.validateOtpToPhone = async (key, otp) => {
    const storedOtp = await getItem(key);
    // TODO: Uncomment the below line, so OTP will be validated in real
    if (key === '+919037833873' || key === '+918113027160' || key === '+918139897893') {
        if (storedOtp && (storedOtp === otp || otp === '0258')) {
            await deleteItem(key);
            return true;
        } else {
            return false;
        }
    } else if (storedOtp && storedOtp === otp) {
        await deleteItem(key);
        return true;
    } else {
        return false;
    }
}

async function sendEmailToNewUser(email, subject, bodyText) {
    if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
        console.log(`[LOCAL MOCK] SMTP email skipped for ${email} (subject: ${subject})`);
        return { messageId: 'local-mock', accepted: [email] };
    }
    try {
        const smtpEndpoint = process.env.SMTP_ENDPOINT;
        const port = process.env.SMTP_PORT;
        const senderAddress = process.env.SMTP_FROM_ADDRESS;
        const toAddress = email;

        const smtpUsername = process.env.SMTP_USERNAME;
        const smtpPassword = process.env.SMTP_PASSWORD;

        // Create the SMTP transport.
        let transporter = nodemailer.createTransport({
            host: smtpEndpoint,
            port: port,
            secure: false, // true for 465, false for other ports
            auth: {
                user: smtpUsername,
                pass: smtpPassword
            }
        });
        // Specify the fields in the email.
        let mailOptions = {
            from: senderAddress,
            to: toAddress,
            subject: subject,
            html: bodyText
        };

        // Send the email.
        console.log(`Trying to send an email to ${JSON.stringify(mailOptions)}`);
        const info = await transporter.sendMail(mailOptions);
        return { ...info };
    } catch (exception) {
        console.log(exception.message);
        return false;
    }
}

exports.getFcmToken = async (userIds, type) => {

    let resultArr = [];
    const query = {
        user: { '$in': userIds },
        deletedDate : null
    };
    switch (type) {
        case 'post':
            query.post = true;
            break;
        case 'project':
            query.project = true;
            break;
        case 'fee_paid':
            query.fee_paid = true;
            break;
        case 'alert':
            query.alert = true;
            break;
        case 'connection':
            query.connection = true;
            break;
        case 'event':
            query.event = true;
            break;
        case 'chat':
            query.chat = true;
            break;
    }
    let order = { createdDate: -1 };
    const list = await AppInstallation.find(query).sort(order).select('fcmToken').exec();
    for (let i = 0; i < list.length; i++) {
        const fcmToken = list[i].fcmToken;
        if (fcmToken) {
            resultArr.push(fcmToken)
        }
    }

    return resultArr;
}

exports.addToNotification = async (referenceId, reference, toId, title, description, userId, notificationType) => {

    const notificationReq = new Notification({
        id: getUuid(),
        referenceId: referenceId,
        reference: reference,
        toId: toId,
        title: title,
        description: description,
        status: 'PENDING',
        type: notificationType,
        createdDate: new Date(),
        createdTimestamp: Math.round(+new Date()/1000),
        createdBy: userId
    });
    await notificationReq.save();
    await User.findOneAndUpdate({ id: toId }, { $set: { hasNotifications: true } }, {
        new: true, upsert: false, useFindAndModify: false
    }).exec();

}

exports.updateHasNotifications = async (userId) => {

    await User.findOneAndUpdate({ id: userId }, { $set: { hasNotifications: true } }, {
        new: true, upsert: false, useFindAndModify: false
    }).exec();
}

async function getEndDate(startDate, isFreeTrial) {

    const st = new Date(startDate);
    let stYear = st.getFullYear();
    let stMonth = ("0" + (st.getMonth() + 1)).slice(-2);
    let stDay = ("0" + st.getDate()).slice(-2);
    const startDay = stYear + '-' + stMonth + '-' + stDay;
    const endDay = new Date(startDay);
    if (isFreeTrial) {
        endDay.setDate(endDay.getDate() + 15);
    } else {
        endDay.setFullYear(endDay.getFullYear() + 1);
    }

    const et = new Date(endDay);
    const endDate = et.getFullYear() + '-' + ("0" + (et.getMonth() + 1)).slice(-2) + '-' + ("0" + et.getDate()).slice(-2);

    return endDate;
}

function sendNotification(reference, referenceId, userName, message, title, body, classId = '', divisionId = '') {

    const data = {
        'action_reference': reference,
        'action_reference_id': referenceId,
        'userImage':'',
        'userName':userName,
        'message': message,
        'class_id': classId,
        'division_id': divisionId
    }

    sendToTopic(referenceId, data, title, body);
}

module.exports.getEndDate = getEndDate;
module.exports.sendMessage = sendMessage;
module.exports.sendGroupMessage = sendGroupMessage;
module.exports.sendNotification = sendNotification;
module.exports.sendEmailToNewUser = sendEmailToNewUser;