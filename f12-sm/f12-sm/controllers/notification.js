
const fs = require("fs");
const path = require("path");
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../modules/f12-node-user-app/utils/logger');
const logger = new Logger(process.env.LOG_LEVEL);

var admin = require("firebase-admin");

const saPath = path.resolve(__dirname, "../sm-test-firebase-adminsdk-w5th8-b9072530bd.json");
var serviceAccount = (process.env.IS_LOCAL_ENVIRONMENT !== 'true' && fs.existsSync(saPath)) ? require(saPath) : null;
  const { sendByToken,subscribeTopic,sendToTopic,unsubscribeTopic } = require('../modules/f12-node-user-app/utils/fb-notification');
const User = require("../modules/f12-node-user-app/models/User");
const AppInstallation = require("../modules/f12-node-user-app/models/AppInstallation");
const { getUuid } = require("../modules/f12-node-user-app/utils/database-util");
const { getFcmToken, addToNotification, sendOtpToPhone } = require("../modules/f12-node-user-app/utils/notification-util");
const {formatPhoneNumber} = require("../modules/f12-node-user-app/utils/token-util");
const {sendMessage} = require("../modules/f12-node-user-app/utils/notification-util");
const {addToNotificationLog} = require("../modules/f12-node-user-app/utils/notification-util");
const {sendByTopic} = require("../modules/f12-node-user-app/utils/fb-notification");

exports.sendNotification = async (req, res) => {
    const tokens = [
        'fXzIehAoDkcdmPH-dICcFE:APA91bGuQyCbGGIr4ANDOcquMHmIftWb6INMSMi-oFr7vaykPUnejvkCiglk8Vs6Tnhs2l6ZAEbg419iipUxj0iZuUcEef3O2e6xmTOzICOIs3JXaDuYOd2TInZ0Zao5pj23lA2dnnfx',
    ]
    const data = {
        'action_reference': 'POST_NOTIFICATION',
        'action_reference_id': 'PostID',
        'userImage':'https://www.mysportlink.com/assets/images/msl/mysportlink_logo.png',
        'userName':'Logged User Name',
        'message': 'Message data',
    }

    const topic ='mytopic';
    sendByToken(tokens,data);
    //subscribeTopic(tokens,topic);
    //unsubscribeTopic(tokens,topic);
   //sendToTopic(topic,data);
}

exports.sendOTPNotification = async (req, res) => {

    const phone = '+919746672723';
    await sendOtpToPhone(phone);
}

exports.enableNotification = async (req, res) => {
    try {

        const userId = req.user.id;
        const user = await User.findOne({ id : userId }).exec();
        if (user) {
            let appInstaObj = {};
            //todo - check with user id when user-auth is merged (user : user._id)
            const existAppData = await AppInstallation.findOne({ fcmToken : req.body.fcmToken, deletedDate : null });
            if (existAppData) {
                let updateAppData = {
                    lastUpdatedDate: new Date(),
                    post: req.body.post,
                    user: user._id,
                    connection: req.body.connection,
                    journal: req.body.journal,
                    chat: req.body.chat
                }
                appInstaObj = await AppInstallation.findOneAndUpdate({ fcmToken : req.body.fcmToken, deletedDate : null }, { $set: updateAppData }, { new: true, upsert: false, useFindAndModify: false }).exec();
            } else {
                const appInstaReq = new AppInstallation({
                    id: getUuid(),
                    user: user._id,
                    post: req.body.post,
                    connection: req.body.connection,
                    journal: req.body.journal,
                    chat: req.body.chat,
                    deletedDate: null,
                    createdBy: user.id,
                    createdDate: new Date()
                });
                appInstaObj = await appInstaReq.save();
            }
            logger.debug("Valid user found in datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: `Notification settings updated`,
                id: appInstaObj.id
            }));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.getNotification = async (req, res) => {
    try {

        const userId = req.user.id;
        const user = await User.findOne({ id: userId }).exec();
        let result = {};
        if (user) {
            const appInstaData = await AppInstallation.findOne({
                user: user._id,
                fcmToken: req.query.fcmToken,
                deletedDate: null
            });
            if (appInstaData) {
                result = {
                    post: appInstaData.post,
                    chat: appInstaData.chat,
                    connection: appInstaData.connection,
                    journal: appInstaData.journal
                }
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.sendChatNotification = async (req, res) => {
    try {

        const userId = req.body.userId;
        const reference = req.body.reference;
        const referenceId = req.body.referenceId;
        const message = req.body.message;
        const title = req.body.title;
        const loggedId = req.user.id;
        const loggedUser = await User.findOne({ id: loggedId }).exec();
        const user = await User.findOne({ id: userId }).exec();

        if (loggedId !== userId) {
            const fcmToken = await getFcmToken([user._id], 'chat');
            if (fcmToken.length > 0) {
                const firstName = user.profile.get('firstName');
                const lastName = user.profile.get('lastName');
                let name = firstName;
                if (lastName) {
                    name = firstName + ' ' + lastName;
                }
                const data = {
                    'action_reference': reference,
                    'action_reference_id': referenceId,
                    'userName': name
                };

                const notification = {
                    'title': title,
                    'body': message
                };

                await sendByToken(fcmToken, data, notification);
                //await addToNotification(referenceId, reference, user.id, title, message, loggedId);
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    message: `Message sent successfully`
                }));
            } else {
                res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", "No token"));
            }
        } else {
            res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", "Can't send self notification"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.runPushNotification = async () => {
    try {
        const journalUser = await JournalUser.find({ isStarted: true, deletedDate : null }).populate('journal');

        if (!journalUser || journalUser.length === 0) {
            logger.info("No items for to do");
            return createErrorResp("JournalUserNotRetrieved", "Started journals could not be fetched");
        }

        for (let i = 0; i < journalUser.length; i++) {
            await sendAnalysisNotification(journalUser[i]);
        }

    } catch (exception) {
        logger.error(exception);
        return createErrorResp("FailedToAddNewJournal", exception.message);
    }
}

async function addPushNotification(userId, refId, type, notification) {
    try {

        //add push notification
        const fcmToken = await getFcmToken(user._id, type);
        if (fcmToken.length > 0) {
            const data = {
                'action_reference': 'COMPETITION_NOTIFICATION',
                'action_reference_id': refId,
                'userName': 'My SportLink',
            };

            await sendByToken(fcmToken, data, notification);
            await addToNotification(refId, 'COMPETITION_NOTIFICATION', userId, notification.title, notification.body);
        }

    } catch (exception) {
        return null;
    }
}

async function sendAnalysisNotification(journalUser)
{
    //Competition - Anlayis
    const dt = new Date();
    let year = dt.getFullYear();
    let month = ("0" + (dt.getMonth() + 1)).slice(-2)
    let day = ("0" + dt.getDate()).slice(-2);
    const todayDate = year+'-'+month+'-'+day;
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(new Date().getDate() + 2);
    const preAnalysis = await Analysis.find( {
        isPreCompleted: false,
        journalUserId: journalUser.id,
        date : { '$gt': todayDate, '$lt' : dayAfterTomorrow },
        deletedDate : null
    });
    if (preAnalysis) {
        for (let j = 0; j < preAnalysis.length; j++) {
            const notificationDataCount = await Notification.countDocuments({
                referenceId: preAnalysis[j].id,
                deletedDate: null
            });
            if (!notificationDataCount) {
                const notification = {
                    'title': 'Pre Competition',
                    'body': 'Please update Pre match details'
                };
                await addPushNotification(preAnalysis[j].createdBy, preAnalysis[j].id, 'journal', notification);
            }
        }
    }

    const dayBeforeYesterday = new Date();
    dayBeforeYesterday.setDate(new Date().getDate() - 2);
    const postAnalysis = await Analysis.find( {
        isPostCompleted: false,
        journalUserId: journalUser.id,
        date : { '$gt': dayBeforeYesterday, '$lt' : todayDate },
        deletedDate : null
    });
    if (postAnalysis) {
        for (let j = 0; j < postAnalysis.length; j++) {
            const notificationDataCount = await Notification.countDocuments({
                referenceId: postAnalysis[j].id,
                deletedDate: null
            });
            if (!notificationDataCount) {
                const notification = {
                    'title': 'Post Competition',
                    'body': 'Please update Post match details'
                };
                await addPushNotification(postAnalysis[j].createdBy, postAnalysis[j].id, 'journal', notification);
            }
        }
    }
}

async function sendEmailToUser(email, subject, content) {
    if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
        console.log(`[LOCAL MOCK] SparkPost email skipped for ${email} (subject: ${subject})`);
        return true;
    }
    try {

        const SparkPost = require('sparkpost');
        const sparky = new SparkPost('a2be52a1df040653362feebfd26d6b1bb9975b4e');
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
                "from": "info@noreply.ifapthub.com",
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

module.exports.sendEmailToUser = sendEmailToUser;
