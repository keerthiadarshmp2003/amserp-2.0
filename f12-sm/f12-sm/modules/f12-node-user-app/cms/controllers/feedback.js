const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../utils/response-util');
const {Logger} = require('../../utils/logger');
const Feedback = require('../../models/Feedback');
const {getFileUrl} = require('../../utils/image-upload-service');
const logger = new Logger(process.env.LOG_LEVEL);

exports.list = async (req, res) => {
    try {

        let limit = 0, skip = 0,  query = { deletedDate: { '$eq': null } };
        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        let result = [];
        const feedbacks = await Feedback.find(query).select('id title description').limit(limit).skip(skip).exec();
        const totalItem = await Feedback.countDocuments(query).exec();
        for (let i = 0; i < feedbacks.length; i++) {
            const item = feedbacks[i];
            result.push({
                id: item.id,
                title: item.title,
                description: item.description
            });
        }
        if (feedbacks && totalItem > 0) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
                totalItems: totalItem
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([]));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FeedbacksNotRetrieved", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        let result = [];
        const feedback = await Feedback.findOne({ id: req.params.id }).populate('user').select('id title description phoneNumber createdDate');
        const userName = `${feedback.user?.profile?.get('firstName') ?? ''} ${feedback.user?.profile?.get('lastName') ?? ''}`;
        const profileImageUrl = await getFileUrl(feedback.user?.id, 'PROFILE_IMAGE');

        result = {
            id: feedback.id,
            title: feedback.title,
            description: feedback.description,
            user: userName,
            phoneNumber: feedback.phoneNumber,
            img: profileImageUrl,
            createdDate: feedback.createdDate,
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FeedbacksNotRetrieved", exception.message));
    }
}

