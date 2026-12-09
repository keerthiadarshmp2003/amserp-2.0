const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");
const {getMessaging} = require("firebase-admin/messaging");
const isLocalMode = process.env.IS_LOCAL_ENVIRONMENT === 'true';
let serviceAcc = process.env.SERVICE_ACCOUNT;
if (!serviceAcc) {
    serviceAcc = 'school-management-8cdab-firebase-adminsdk-9x02r-3ec94bf9a0.json';
}
const serviceAccountPath = path.resolve(__dirname, "../../../", serviceAcc);
const serviceAccount = (!isLocalMode && fs.existsSync(serviceAccountPath)) ? require(serviceAccountPath) : null;

//reference : https://firebase.google.com/docs/cloud-messaging/send-message

async function initFB(){
    if (isLocalMode || !serviceAccount) {
        return null;
    }
    try{
        if (admin.apps && admin.apps.length > 0) {
            return admin.app();
        }
        return admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            //databaseURL: "https://organization-9165e-default-rtdb.firebaseio.com"
        });
    }catch(exception){
        console.log(exception);
    }

}

exports.sendByToken = async (tokens, data, notification) => {
    if (isLocalMode || !serviceAccount) {
        console.log('[LOCAL MOCK] Firebase sendByToken skipped');
        return [];
    }

    try{
        await initFB();
        const message = {
            data: data,
            notification: notification,
            /* notification :{
                body:'TEST',
                title :'test Title',
                badge:2,
              sound : 'default',
              image : 'https://www.mysportlink.com/assets/images/msl/mysportlink_logo.png'
            }, */
            tokens: tokens,
          };
        getMessaging().sendMulticast(message)
        .then((response) => {
          if (response.failureCount > 0) {
            const failedTokens = [];
            response.responses.forEach((resp, idx) => {
              if (!resp.success) {
               // failedTokens.push(registrationTokens[idx]);
              }
            });
            console.log('List of tokens that caused failures: ' + failedTokens);
            return failedTokens;
          }
        });
    }catch(exception){
        console.log('Error subscribing to topic:', exception);
    }
    
}

exports.sendByTopic = async (orgId, data, notification) => {
    if (isLocalMode || !serviceAccount) {
        console.log('[LOCAL MOCK] Firebase sendByTopic skipped');
        return [];
    }

    try{
        await initFB();
        const message = {
            data: data,
            notification: notification,
            topic: orgId
        };
        getMessaging().send(message)
            .then((response) => {
            if (response.failureCount > 0) {
                const failedTokens = [];
                response.responses.forEach((resp, idx) => {
                    if (!resp.success) {
                        failedTokens.push(registrationTokens[idx]);
                    }
                });
                console.log('List of tokens that caused failures: ' + failedTokens);
                return failedTokens;
            }
        });
    }catch(exception){
        console.log('Error subscribing to topic:', exception);
    }

}

exports.subscribeTopic = async (tokens,topic) => {
    if (isLocalMode || !serviceAccount) {
        console.log('[LOCAL MOCK] Firebase subscribeTopic skipped');
        return;
    }

    await initFB();
    getMessaging().subscribeToTopic(tokens,topic)
    .then((response) => {
        console.log('Successfully subscribed to topic:', response);
    })
    .catch((error) => {
            console.log('Error subscribing to topic:', error);
    });
}

exports.unsubscribeTopic = async (tokens, topic) => {
    if (isLocalMode || !serviceAccount) {
        console.log('[LOCAL MOCK] Firebase unsubscribeTopic skipped');
        return;
    }

    await initFB();
    getMessaging().unsubscribeFromTopic(tokens,topic)
    .then((response) => {
        console.log('Successfully unsubscribed from topic:', response);
    })
    .catch((error) => {
            console.log('Error subscribing to topic:', error);
    });
}

exports.sendToTopic = async (topic, data, title = '', body = '') => {
    if (isLocalMode || !serviceAccount) {
        console.log('[LOCAL MOCK] Firebase sendToTopic skipped');
        return;
    }

    await initFB();
    const message = {
        data: data,
        notification: {
            title: title??'School Notification',
            body: body??'School Notification',
            imageUrl:'https://www.mysportlink.com/assets/images/msl/mysportlink_logo.png',
        },
        topic: topic
    };
    getMessaging().send(message)
    .then((response) => {
        console.log('Successfully sent message:', response);
    })
    .catch((error) => {
        console.log('Error sending message:', error);
    });
}

exports.initFB = initFB;