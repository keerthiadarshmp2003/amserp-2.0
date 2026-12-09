const axios = require("axios");
const { RESPONSE_CODES, createErrorResp } = require("../utils/response-util");
const { Logger } = require("../utils/logger");
const logger = new Logger(process.env.LOG_LEVEL);

// Utility to initialize Axios configuration
function initConfig(url, data) {
    logger.debug(`https://api.interakt.ai/v1/public/${url}`);
    return {
        method: 'post',
        maxBodyLength: Infinity,
        url: `https://api.interakt.ai/v1/public/${url}`,
        headers: {
            'Authorization': process.env.INTERAKT_KEY,
            'Content-Type': 'application/json'
        },
        data,
    };
}

// Send Message API
async function sendMessage(phoneNumber, message = "This msg is sent via API", callbackData = "some_callback_data") {
    const payload = JSON.stringify({
        userId: "", // Leave blank if optional
        fullPhoneNumber: phoneNumber,
        callbackData,
        type: "Text",
        data: {
            message,
        },
    });

    try {
        const config = initConfig('message/', payload);
        const response = await axios(config);
        logger.info(`Message sent successfully: ${JSON.stringify(response.data)}`);
        return response.data;
    } catch (error) {
        logger.error(`Error sending message: ${getErrorDetails(error)}`);
        throw createErrorResp("MessageError", error.message);
    }
}


// Send Message API
async function sendMessageWithTemplate(phoneNumber, message = "This msg is sent via API") {
    var data = {
          /*"countryCode": "+91",
        "phoneNumber": phoneNumber,*/
        "fullPhoneNumber": phoneNumber, // Optional, Either fullPhoneNumber or phoneNumber + CountryCode is required
         "callbackData": "some text here",
        "type": "Template",
        "template": {
              "name": 'bus_tracking_u6',
            "languageCode": "en",
            "bodyValues": [
                "ok",
                "body_variable_value_n"
            ]   }};

    const config = initConfig('message/', data);

    axios(config)
        .then(function (response) {
            console.log(JSON.stringify(response.data));
        })
        .catch(function (error) {
            console.log(error);
        });

}

// Create User API
async function createUser(phoneNumber, name, email = '', tags = [], whatsappOptedIn = true) {
    const payload = JSON.stringify({
        userId: "", // Optional
        fullPhoneNumber: phoneNumber,//either fullPhoneNumber or phoneNumber + countryCode
        /*phoneNumber,
        countryCode: "+91",*/
        traits: {
            name,
            email,
            whatsapp_opted_in: whatsappOptedIn,
        },
        tags,
    });

    try {
        const config = initConfig('track/users/', payload);
        const response = await axios(config);
        logger.info(`User created successfully: ${JSON.stringify(response.data)}`);
        return response.data;
    } catch (error) {
        logger.error(`Error creating user: ${getErrorDetails(error)}`);
        throw createErrorResp("CreateUserError", error.message);
    }
}

async function sendAudioMessage(phoneNumber, videoUrl, callbackData = "video_callback", message = '') {

    const payload = JSON.stringify({
        userId: "",
        fullPhoneNumber: phoneNumber,
        type: "Template",
        callbackData,
        template: {
            name: 'bus_tracking_1',
            languageCode: "en",
            bodyValues: [message],
            headerValues: [
                videoUrl
            ],
        },
    });

    try {
        logger.debug(`Payload: ${payload}`); // Log payload for debugging
        const config = initConfig('message/', payload);
        const response = await axios(config);
        logger.info(`Video message sent successfully: ${JSON.stringify(response.data)}`);
        return response.data;
    } catch (error) {
        logger.error(`Error response: ${JSON.stringify(error.response?.data || error.message)}`);
        throw createErrorResp("VideoMessageError", error.message);
    }
}

// Fetch Users API
async function fetchUsers(filters = [], offset = 0, limit = 100) {
    const payload = JSON.stringify({ filters });
    try {
        const config = initConfig(`apis/users/?offset=${offset}&limit=${limit}`, payload);
        const response = await axios(config);
        logger.info(`Fetched users successfully: ${JSON.stringify(response.data)}`);
        return response.data;
    } catch (error) {
        logger.error(`Error fetching users: ${getErrorDetails(error)}`);
        throw createErrorResp("FetchUsersError", error.message);
    }
}

// Utility for standardized error details
function getErrorDetails(error) {
    if (error.response) {
        return `Status: ${error.response.status}, Data: ${JSON.stringify(error.response.data)}`;
    }
    return error.message;
}

module.exports = {
    sendMessage,
    createUser,
    fetchUsers,
    sendMessageWithTemplate,
    sendAudioMessage
};
