const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../../utils/response-util');
const { Logger } = require('../../../../../utils/logger');
const User = require('../../../../f12-node-user-app/models/User');
const Like = require('../../../../f12-node-user-app/models/Like');
const Post = require('../../../models/SalesPost');
const { getUuid } = require('../../../../../utils/database-util');
const { getFileUrl } = require('../../../../../utils/image-upload-service');
const {getFcmToken, addToNotification} = require("../../../../../utils/notification-util");
const {sendByToken} = require("../../../../../utils/fb-notification");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addLike = async (req, res) => {
    try {

        const referenceId = req.body.referenceId;
        const reference = req.body.reference;
        const userId = req.user.id;
        const user = await User.findOne({ id : userId });
        const item = await Like.findOne({
            reference: reference,
            referenceId: referenceId,
            createdBy: userId,
            deletedDate: null
        });
        const postData = await Post.findOne({ id: referenceId, deletedDate: null });

        if (referenceId && reference) {

            if (!item) {
                const likeReq = new Like({
                    id: getUuid(),
                    reference: reference,
                    referenceId: referenceId,
                    lastUpdatedDate: new Date(),
                    deletedDate: null,
                    createdDate: new Date(),
                    createdBy: req.user.id
                });

                const likeRes = await likeReq.save();
                const likeCount = postData.likeCount??0;
                const updateLikeCount = parseInt(likeCount) + parseInt(1);
                await Post.findOneAndUpdate({ id: postData.id }, { $set: { likeCount: updateLikeCount }}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                const postCreatedUserData = await User.findOne({ id: postData.createdBy });

                //add push notification
                /*if (postCreatedUserData.id !== userId) {
                    const fcmToken = await getFcmToken([postCreatedUserData._id], 'post');
                    if (fcmToken.length > 0) {
                        const firstName = user.profile.get('firstName');
                        const lastName = user.profile.get('lastName');
                        let name = firstName;
                        if (lastName) {
                            name = firstName + ' ' + lastName;
                        }
                        const data = {
                            'action_reference': 'POST_NOTIFICATION',
                            'action_reference_id': postData.id,
                            'userName': name
                        };
                        let postTitle = postData.title;
                        if (postData.title === 'defaultPostTextForEmptyTitle') {
                            postTitle = 'Post Notification';
                        }
                        const notification = {
                            'title': postTitle,
                            'body': name +' liked your post'
                        };

                        await sendByToken(fcmToken, data, notification);
                        await addToNotification(postData.id, 'POST_NOTIFICATION', postCreatedUserData.id, postTitle, name +' liked your post', userId);
                    }
                }*/
                return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                    message: "Liked successfully",
                    id: likeRes.id,
                    userId: postCreatedUserData.id
                }));

            } else {
                const dataToUpdate = {
                    deletedDate: new Date(),
                    deletedBy: req.user.id
                }
                const likeId = item.id;
                const dislikeRes = await Like.findOneAndUpdate({
                    id: likeId,
                    deletedDate: null
                }, {$set: dataToUpdate}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                const likeCount = postData.likeCount??0;
                const updateLikeCount = parseInt(likeCount) - 1;

                const postCreatedUserData = await User.findOne({ id: postData.createdBy });
                await Post.findOneAndUpdate({ id: postData.id }, { $set: { likeCount: updateLikeCount }}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                    message: "Disliked successfully",
                    id: dislikeRes.id
                }));
            }

        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToSaveLike", exception.message));
    }
}

exports.getLikeList = async (req, res) => {
    try {

        let resultArr = [];
        let limit = 0, skip = 0;
        const fields = 'id reference referenceId createdDate createdBy';
        const referenceId = req.query.referenceId;
        const reference = req.query.reference;

        const query = {
            referenceId: referenceId,
            reference: reference,
            deletedDate: null
        };
        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        const order = { createdDate : -1 };
        const list = await Like.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const createdBy = item.createdBy;
            const userData = await User.findOne({ id: createdBy });
            const firstName = userData.profile.get('firstName');
            const lastName = userData.profile.get('lastName');
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            const profileImageUrl = await getFileUrl(item.createdBy, 'PROFILE_IMAGE');
            resultArr.push({
                id: item.id,
                name: name,
                profileImageUrl: profileImageUrl,
                createdBy: item.createdBy,
                createdDate: item.createdDate
            });
        }
        if (resultArr && resultArr.length > 0) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resultArr, {
                totalItems: list.length
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([]));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieveTraining", exception.message));
    }
}
