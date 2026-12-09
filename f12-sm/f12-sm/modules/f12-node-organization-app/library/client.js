
const {RESPONSE_CODES, createErrorResp} = require("../../f12-node-user-app/utils/response-util");
const { Logger } = require('../../f12-node-user-app/utils/logger');
const logger = new Logger(process.env.LOG_LEVEL);
const Client = require("../models/Client");

async function add(inputArr) {

    try {

        const saveReq = new Client(inputArr);

        return await saveReq.save();

    } catch (exception) {
        return null;
    }
}

async function update(id, inputArr) {

    try {

        return await Client.findOneAndUpdate({ id: id }, {$set: inputArr}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();


    } catch (exception) {
        return null;
    }
}

async function get(filter, fields, populated = '') {
    try {
        // Ensure _id is excluded and other fields are selected
        return await Client.findOne(filter)
            .select(fields)
            .populate(populated);
    } catch (exception) {
        console.error(exception); // Optionally log the exception for debugging
        return null;
    }
}

async function getList(query, fields, populated = '', limitParam = 20, pageNumber = 0, order = '') {
    try {
        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const selectedFields = fields.split(' ').reduce((acc, field) => {
            acc[field] = 1; // Include the specific field
            return acc;
        }, { _id: 0 }); // Exclude _id

        return await Client.find(query)
            .select(selectedFields)
            .populate(populated)
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

    } catch (exception) {
        console.error('Error fetching list:', exception);
        return null;
    }
}

async function getTotal(query) {

    try {

        return await Client.countDocuments(query).exec();

    } catch (exception) {
        return null;
    }
}

async function getUpdatableFields(body, updatableFields) {
    try {
        const updatedFields = {};

        updatableFields.forEach(field => {
            if (body[field]) {
                updatedFields[field] = body[field];
            }
        });

        return updatedFields;
    } catch (exception) {
        console.error('Error in getUpdatableFields:', exception);
        return {};
    }
}

module.exports.add = add;
module.exports.update = update;
module.exports.get = get;
module.exports.getList = getList;
module.exports.getTotal = getTotal;
module.exports.getUpdatableFields = getUpdatableFields;
