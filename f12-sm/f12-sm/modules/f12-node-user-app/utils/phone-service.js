const AWS = require('aws-sdk');

module.exports = async function (phoneNumber, message) {
    try {

        const sns = new AWS.SNS({
            region: process.env.AWS_REGION
        });
        var params = {
            Message: message,
            MessageStructure: 'string',
            PhoneNumber: phoneNumber
        };
        return new Promise((resolve, reject) => {
            sns.publish(params, function (err, data) {
                if (err) {
                    console.log(err, err.stack); // an error occurred
                    reject(`Could not publish the message to ${phoneNumber}`);
                } else {
                    console.log(data);
                    resolve("Message Sent");
                }
            });
        });
    } catch (exception) {
        console.log(exception.message);
        return false;
    }
}