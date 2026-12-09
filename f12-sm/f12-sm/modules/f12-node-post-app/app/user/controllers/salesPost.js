
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../../utils/response-util');
const { Logger } = require('../../../../../utils/logger');
const Post = require('../../../models/SalesPost');
const PostSettings = require('../../../models/PostSettings');
const View = require('../../../models/View');
const Report = require('../../../models/Reports');
const { getUuid } = require('../../../../../utils/database-util');
const User = require("../../../../f12-node-user-app/models/User");
const Connect = require("../../../../f12-node-user-app/models/Connect");
const logger = new Logger(process.env.LOG_LEVEL);
const { getFileUrl, getSignedGetUrl, getAllFilesByReference, totalFileSizeByUser } = require('../../../../../utils/image-upload-service');
const File = require('../../../../../models/File');
const Like = require("../../../../f12-node-user-app/models/Like");

exports.addNewPost = async (req, res) => {
    try {

        const user = await User.findOne({ id : req.user.id }).select('id profile phoneNumber').exec();
        const postReq = new Post({
            id: getUuid(),
            price: req.body.price,
            description: req.body.description,
            district: user.profile.get('district'),
            address1: user.profile.get('address1'),
            address2: user.profile.get('address2'),
            city: user.profile.get('city'),
            state: user.profile.get('state'),
            country: user.profile.get('country'),
            phoneNumber: user.get('phoneNumber'),
            gender: req.body.gender,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(),
            postedBy: user._id,
        });
        const savedPost = await postReq.save();
        let total = null;
        let count = 0;
        const postSet = await PostSettings.findOne({ deletedDate : null }).select('id count price');
        if (postSet) {
            count = postSet.count + 1;
            total = parseInt(postSet.price) + parseInt(req.body.price);
            await PostSettings.findOneAndUpdate({ id : postSet.id }, { $set: { count : count, price : total } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        } else {
            const setReq = new PostSettings({
                id: getUuid(),
                price: req.body.price,
                count: 1,
                deletedDate: null,
                createdBy: req.user.id,
                createdDate: new Date()
            });
            await setReq.save();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Post has been created successfully",
            id: savedPost.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewPost", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '',query = {};

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.$or = [{'description': new RegExp(searchString, 'i')}, {'district': new RegExp(searchString, 'i')},
                {'address1': new RegExp(searchString, 'i')}, {'address2': new RegExp(searchString, 'i')},
                {'city': new RegExp(searchString, 'i')}, {'state': new RegExp(searchString, 'i')},
                {'country': new RegExp(searchString, 'i')}, {'phoneNumber': new RegExp(searchString, 'i')}];
        }
        if (req.query.tags) {
            searchString = req.query.tags.trim();
            query.tags = new RegExp(searchString, 'i');
        }

        const type = req.query.type;
        let userIds = [];
        if (type === 'my-post') {
            userIds = [req.user.id];
            query.createdBy = { '$in': userIds };
        } else {
            query.isExpired = false;
        }

        query.deletedDate = null;
        const order = { createdDate: -1 };
        const list = await Post.find(query).sort(order).limit(limit).skip(skip).populate('postedBy').exec();
        const totalItems = await Post.countDocuments(query).exec();

        let responsePosts = [];
        for (let i = 0; i < list.length; i++) {
            let postedByArr = {};
            let isMyPost = false;
            const viewCount = await View.countDocuments({ postId : list[i].id, deletedDate: null }).exec();

            if (list[i].postedBy?.profile) {
                const firstName = list[i].postedBy.profile.get('firstName');
                const lastName = list[i].postedBy.profile.get('lastName');
                const district = list[i].district;
                const address1 = list[i].address1;
                const address2 = list[i].address2;
                const city = list[i].city;
                const state = list[i].state;
                const country = list[i].country;
                const latitude = list[i].postedBy.profile.get('latitude')??null;
                const longitude = list[i].postedBy.profile.get('longitude')??null;
                if (list[i].postedBy.id === req.user.id) {
                    isMyPost = true;
                }
                let name = firstName;
                if (lastName) {
                    name = firstName + ' ' + lastName;
                }
                const addressArr = {
                    district: district,
                    address: address1,
                    address2: address2,
                    city: city,
                    state: state,
                    country: country,
                    latitude: latitude,
                    longitude: longitude
                };
                postedByArr = {
                    'id': list[i].postedBy.id,
                    'name': name,
                    'profileImageUrl': await getFileUrl(list[i].postedBy.id, 'PROFILE_IMAGE') ?? '',
                    'phoneNumber': list[i].phoneNumber,
                    'address': addressArr
                }
            }

            //get file list
            const files = await getAllFilesByReference(list[i].id, ['SALES_POST_BIRD']);
            const fileArr = {
                files: files,
                totalFiles: files.length
            }
            let isLiked = false;
            const isLikedData = await Like.findOne( { referenceId : list[i].id, reference : 'post', 'createdBy' : req.user.id, deletedDate : null} ).select('id');
            if (isLikedData) {
                isLiked = true;
            }

            const reportedPosts = await Report.find({ status: 'ACTIVE', reference : 'post', referenceId : list[i].id, 'data.id' : req.user.id }).select('referenceId data');
            const reportedPostData = reportedPosts.map(item => item.data);
            let isReported = false;
            if (reportedPostData.length > 0) {
                isReported = true;
            }

            const price = list[i].price.toString().slice(0,6);
            responsePosts.push({
                id: list[i].id,
                description: list[i].description??null,
                price: parseInt(price),
                gender: list[i].gender??null,
                isExpired: list[i].isExpired,
                isSoldOut: list[i].isSoldOut,
                publishedDate: list[i].publishedDate,
                isEdited: list[i].isEdited??false,
                lastUpdatedDate: list[i].lastUpdatedDate??null,
                isLiked: isLiked,
                isMyPost: isMyPost,
                isReported: isReported,
                media: fileArr,
                likes: list[i].likeCount,
                views: viewCount,
                postedBy: postedByArr,
                createdDate: list[i].createdDate
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responsePosts, {
            totalItems: totalItems
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.editPost = async (req, res) => {
    try {

        const postData = await Post.findOne({ id: req.params.id, deletedDate: null }).select('createdBy').exec();
        if (postData.createdBy !== req.user.id) {
            logger.info("You have no access to edit this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to edit this post"));
        }
        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id,
            isEdited: true
        }
        if (req.body.title) {
            dataToUpdate['title'] = req.body.title;
        }
        if (req.body.description) {
            dataToUpdate['description'] = req.body.description;
        }
        if (req.body.shortDescription) {
            dataToUpdate['shortDescription'] = req.body.shortDescription;
        }
        if (req.body.tags) {
            dataToUpdate['tags'] = req.body.tags;
        }
        const post = await Post.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec();
        if (post) {
            logger.debug("Post updated in data-store");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: post.id,
                title: post.title,
                description: post.description,
                shortDescription: post.shortDescription,
                tags: post.tags ? post.tags.split(',') : [],
                isExpired: post.isExpired,
                publishedDate: post.publishedDate,
                createdDate: post.createdDate,
                createdBy: post.createdBy,
                lastUpdatedDate: post.lastUpdatedDate,
                lastUpdatedBy: post.lastUpdatedBy
            }));
        }
        else {
            logger.info("Unable to fetch valid post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostNotRetrieved", "Post could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PostNotRetrieved", exception.message));
    }
}

exports.viewPost = async (req, res) => {
    try {

        const post = await Post.findOne({ id: req.params.id, deletedDate: null }).populate('postedBy');
        if (post) {
            const firstName = post.postedBy.profile.get('firstName');
            const lastName = post.postedBy.profile.get('lastName');
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            const addressArr = {
                district: post.district,
                address: post.address1,
                address2: post.address2,
                city: post.city,
                state: post.state,
                country: post.country,
                latitude: post.postedBy.profile.get('latitude')??null,
                longitude: post.postedBy.profile.get('longitude')??null
            };
            let postedByArr = {
                id: post.postedBy.id,
                name: name,
                profileImageUrl: await getFileUrl(post.postedBy.id, 'PROFILE_IMAGE')??'',
                phoneNumber: post.phoneNumber,
                address: addressArr
            }

            //get file list
            const files = await getAllFilesByReference(post.id, ['SALES_POST_BIRD']);
            const fileArr = {
                files: files,
                totalFiles: files.length
            }

            let isLiked = false;
            let isMyPost = false;
            const isLikedData = await Like.findOne( { referenceId : post.id, reference : 'post', 'createdBy' : req.user.id, deletedDate : null} ).select('id');
            if (isLikedData) {
                isLiked = true;
            }
            if (post.postedBy.id === req.user.id) {
                isMyPost = true;
            }
            const reportedPosts = await Report.find({ status: 'ACTIVE', reference : 'post', referenceId : post.id, 'data.id' : req.user.id }).select('referenceId data');
            const reportedPostData = reportedPosts.map(item => item.data);
            let isReported = false;
            if (reportedPostData.length > 0) {
                isReported = true;
            }
            let isViewed = false;
            if (await View.findOne({ postId : post.id, userId : req.user.id, deletedDate : null}).select('id')){
                isViewed = true;
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: post.id,
                description: post.description,
                gender: post.gender,
                price: post.price,
                isExpired: post.isExpired,
                isLiked: isLiked,
                isSoldOut: post.isSoldOut??false,
                isMyPost: isMyPost,
                isReported: isReported,
                media: fileArr,
                postedBy: postedByArr,
                createdDate: post.createdDate,
                likes: post.likeCount,
                views: post.viewCount,
                isViewed: isViewed
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostNotRetrieved", "Post could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PostNotRetrieved", exception.message));
    }
}

exports.deletePost = async (req, res) => {
    try {

        const postData = await Post.findOne({ id: req.params.id, deletedDate: null }).select('id createdBy').exec();
        if (postData.createdBy !== req.user.id) {
            logger.info("You have no access to delete this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to delete this post"));
        }
        //get post files by post id
        const files = await File.find({ imageType: 'SALES_POST_BIRD', referenceId : postData.id, deletedDate : null}).select('id');
        if (files) {
            for (let i = 0; i < files.length; i++) {
                const fileDataToUpdate = {
                    deletedDate: new Date(),
                    deletedBy: req.user.id
                }
                await File.findOneAndUpdate({ id: files[i].id }, { $set: fileDataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
            }
        }
        const dataToUpdate = {
            deletedDate: new Date(),
            deletedBy: req.user.id
        }
        const updatedPost = await Post.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedPost) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                message: "Post deleted successfully"
            }));
        } else {
            logger.info("Unable to fetch valid post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostNotRetrieved", "Post does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PostNotRetrieved", exception.message));
    }
}

exports.updateViewCount = async (req, res) => {
    try {

        const postData = await Post.findOne({ id: req.params.id, deletedDate: null }).select('id createdBy viewCount').exec();
        if (postData.createdBy !== req.user.id) {
            if (!await View.findOne({ postId: postData.id, userId: req.user.id, deletedDate: null }).select('id')) {
                const viewReq = new View({
                    id: getUuid(),
                    userId: req.user.id,
                    postId: postData.id,
                    deletedDate: null,
                    createdBy: req.user.id,
                    createdDate: new Date()
                });
                await viewReq.save();
                const viewCount = postData.viewCount + 1;
                const updateData = {
                    viewCount: viewCount
                };
                await Post.findOneAndUpdate({ id: postData.id }, { $set: updateData }, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            message: "View count updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PostNotRetrieved", exception.message));
    }
}

exports.soldOut = async (req, res) => {
    try {

        const postId = req.params.id;
        const postObj = await Post.findOne({ id: postId, deletedDate: null }).select('createdBy isSoldOut');
        if (postObj.createdBy !== req.user.id) {
            logger.info("You have no access to update this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to update this post"));
        }

        let updateData = {};
        if (postObj) {
            const isSoldOut = postObj.isSoldOut??false;
            if(isSoldOut) {
                updateData = {
                    publishedDate: null,
                    isSoldOut: false
                };
            } else {
                updateData = {
                    publishedDate: new Date(),
                    isSoldOut: true
                };
            }
            await Post.findOneAndUpdate({ id: postId }, { $set: updateData }, {
                new: true, upsert: false, useFindAndModify: false
            }).exec();
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Updated"
            }));
        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

exports.repost = async (req, res) => {
    try {

        const postId = req.params.id;
        const postObj = await Post.findOne({ id: postId, deletedDate: null, isSoldOut : false, isExpired : true }).select('createdBy isSoldOut isExpired');
        if (!postObj) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "Sold out / Not expired"));
        }
        if (postObj.createdBy !== req.user.id) {
            logger.info("You have no access to update this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to update this post"));
        }
        if (postObj) {
            const updateData = {
                createdDate: new Date(),
                isExpired: false
            };
            await Post.findOneAndUpdate({ id: postId }, { $set: updateData }, {
                new: true, upsert: false, useFindAndModify: false
            }).exec();
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Re posted succesfully"
            }));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }
}

//Not using now
exports.setAsCover = async (req, res) => {
    try {

        const postId = req.params.id;
        const fileId = req.params.fileId;
        const coverFileData = await File.findOne({ id: fileId, deletedDate : null }).exec();
        const postObj = await Post.findOne({ id: postId, deletedDate: null });
        if (postObj.createdBy !== req.user.id) {
            logger.info("You have no access to publish / un publish this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to publish / un publish this post"));
        }
        if (postObj) {
            const updateData = {
                coverId: coverFileData._id,
                lastUpdatedDate: new Date(),
                lastUpdatedBy: req.user.id
            };
            await Post.findOneAndUpdate({ id: postId }, { $set: updateData }, {
                new: true, upsert: false, useFindAndModify: false
            }).exec();
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Added as cover image"
            }));
        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }

}

exports.report = async (req, res) => {
    try {

        const referenceId = req.params.id;
        const reference = req.body.reference;
        const reportObj = await Report.findOne({ referenceId : referenceId, reference : reference });
        
        if (referenceId) {
            const reportItem = [
                {
                    id: req.user.id,
                    time: new Date(),
                    reason: req.body.reason,
                    description: req.body.description
                }
            ]
            if (reportObj) {
                const dataItem = reportObj.data;
                const reportValue = dataItem?.filter((a) => req.user.id === a.get('id'));

                if (reportValue.length) {
                    logger.info("You are already reported");
                    return res.status(RESPONSE_CODES.OK).json(createErrorResp("ReportAccessDenied", "You are already reported"));
                }
                dataItem.push({
                    id: req.user.id,
                    time: new Date(),
                    reason: req.body.reason,
                    description: req.body.description
                });
                const dataToUpdate = {
                    lastUpdatedDate: new Date(),
                    'data': dataItem
                }
                await Report.findOneAndUpdate({
                    reference: reference,
                    referenceId: referenceId
                }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec();
            } else {
                const reportData = new Report({
                    id: getUuid(),
                    referenceId: referenceId,
                    reference: reference,
                    data: reportItem,
                    status: 'ACTIVE',
                    createdDate: new Date(),
                    createdBy: req.user.id
                });
                reportData.save();
            }

            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                message: "Reported successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }

}
