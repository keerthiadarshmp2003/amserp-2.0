
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../utils/response-util');
const { Logger } = require('../../../../utils/logger');
const Post = require('../../models/Post');
const Report = require('../../models/Reports');
const { getUuid } = require('../../../../utils/database-util');
const User = require("../../../f12-node-user-app/models/User");
const logger = new Logger(process.env.LOG_LEVEL);
const { getSignedGetUrl, getFileUrl } = require('../../../../utils/image-upload-service');
const File = require('../../../../models/File');

exports.addNewPost = async (req, res) => {
    try {

        const user = await User.findOne({ id : req.user.id }).exec();
        const postReq = new Post({
            id: getUuid(),
            title: req.body.title,
            description: req.body.description,
            shortDescription: req.body.shortDescription,
            tags: req.body.tags,
            type: 'ADMIN',
            lastUpdatedDate: new Date(),
            deletedDate: null,
            createdBy: req.user.id,
            postedBy: user._id,
            createdDate: new Date()
        });
        const savedPost = await postReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Post has been created successfully",
            id: savedPost.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewPost", exception.message));
    }

}

exports.getPostList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = {};

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.title = new RegExp(searchString, 'i');
        }
        if (req.query.tags) {
            searchString = req.query.tags.trim();
            query.tags = new RegExp(searchString, 'i');
        }
        
        query.deletedDate = { '$eq': null };

        const fields = 'id title shortDescription tags isPublished publishedDate createdDate createdBy';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { lastUpdatedDate: -1 };
        const list = await Post.find(query).select(fields).sort(order).limit(limit).skip(skip).populate('coverId').populate('postedBy').exec();
        const totalItems = await Post.countDocuments(query).exec();
        let responsePosts = [];
        for (let i = 0; i < list.length; i++) {
            const firstName = list[i].postedBy.profile.get('firstName');
            const lastName = list[i].postedBy.profile.get('lastName');
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            let postedByArr = {
                'id': list[i].postedBy.id,
                'name': name,
                'profileImageUrl': await getFileUrl(list[i].postedBy.id, 'PROFILE_IMAGE')??''
            }
            let isMyPost = false;
            if (list[i].postedBy.id === req.user.id) {
                isMyPost = true;
            }
            responsePosts.push({
                id: list[i].id,
                title: list[i].title,
                shortDescription: list[i].shortDescription,
                tags: list[i].tags ? list[i].tags.split(',') : [],
                isPublished: list[i].isPublished,
                publishedDate: list[i].publishedDate,
                postedBy: postedByArr,
                isMyPost: isMyPost,
                createdDate: list[i].createdDate,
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

exports.getReportedPostList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '';

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.title = new RegExp(searchString, 'i');
        }
        if (req.query.tags) {
            searchString = req.query.tags.trim();
            query.tags = new RegExp(searchString, 'i');
        }

        let query = {
            status: { '$eq': 'ACTIVE' },
            reference: 'post'
        };

        const fields = 'id data referenceId';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: 1 };
        const list = await Report.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Report.countDocuments(query).exec();
        let responsePosts = [];
        for (let i = 0; i < list.length; i++) {
            const postData = await Post.findOne({ id : list[i].referenceId, deletedDate : null }).select('title description');
            responsePosts.push({
                id: list[i].id,
                title: postData.title,
                description: postData.description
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

exports.viewReportedPost = async (req, res) => {
    try {

        let resultArr = [];
        const report = await Report.findOne({ id: req.params.id, deletedDate: null });
        if (report) {
            const data = report.data;
            let reportArr = {};
            let postData = [];
            if (data) {
                for (let i = 0; i < data.length; i ++) {
                    const userId = data[i]?.get('id') ?? '';
                    const postId = report.referenceId;
                    postData = await Post.findOne({ id: postId }).select('title description shortDescription tags isPublished publishedDate');
                    const userData = await User.findOne({ id: userId }).select('profile');
                    const firstName = userData.profile.get('firstName');
                    const lastName = userData.profile.get('lastName');
                    let name = firstName;
                    if (lastName) {
                        name = firstName+' '+lastName;
                    }
                    const reason = data[i]?.get('reason') ?? '';
                    const description = data[i]?.get('description') ?? '';
                    const time = data[i]?.get('time') ?? '';

                    resultArr.push({
                        user: name,
                        profileImageUrl: await getFileUrl(userId, 'PROFILE_IMAGE')??'',
                        reason: reason,
                        description: description,
                        time: time
                    });
                }
            }

            logger.debug("Report retrieved from datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: postData.id,
                title: postData.title,
                description: postData.description,
                shortDescription: postData.shortDescription,
                tags: postData.tags ? postData.tags.split(',') : [],
                isPublished: postData.isPublished,
                publishedDate: postData.publishedDate,
                user: resultArr
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostNotRetrieved", "Post could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PostNotRetrieved", exception.message));
    }
}

exports.editPost = async (req, res) => {
    try {

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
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
                isPublished: post.isPublished,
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

        const post = await Post.findOne({ id: req.params.id, deletedDate: null }).populate('postedBy').populate('coverId');
        if (post) {
            const firstName = post.postedBy.profile.get('firstName');
            const lastName = post.postedBy.profile.get('lastName');
            let name = firstName;
            if (lastName) {
                name = firstName+' '+lastName;
            }
            let postedByArr = {
                'id': post.postedBy.id,
                'name': name,
                'profileImageUrl': await getFileUrl(post.postedBy.id, 'PROFILE_IMAGE')??''
            }
            //get files
            let postFilesRes = [];
            const postFiles = await File.find({ imageType: { '$in': ['POST_IMAGE', 'POST_VIDEO'] }, referenceId: post.id, deletedDate : null });
            if (postFiles) {
                for (let i = 0; i < postFiles.length; i++) {
                    const item = postFiles[i];
                    const fileData = await File.findOne({ id: item.id, deletedDate : null });
                    const postImageUrl = await getSignedGetUrl(`${item.info?.get('name')}`, item.id);
                    postFilesRes.push({
                        id: item.id,
                        postImageUrl: postImageUrl,
                        'fileName': fileData.info?.get('name'),
                        contentType: fileData.info?.get('contentType'),
                    });
                }
            }

            let updatedByArr = [];
            const updatedUser = await User.findOne( { id: post.lastUpdatedBy });
            if (updatedUser) {
                const updatedUserFirstName = updatedUser.profile.get('firstName');
                const updatedUserLastName = updatedUser.profile.get('lastName');
                let updatedUserName = updatedUserFirstName;
                if (updatedUserLastName) {
                    updatedUserName = updatedUserFirstName + ' ' + updatedUserLastName;
                }
                updatedByArr = {
                    'id': post.lastUpdatedBy,
                    'name': updatedUserName,
                    'profileImageUrl': await getFileUrl(updatedUser.id, 'PROFILE_IMAGE') ?? ''
                }
            }
            logger.debug("Post retrieved from datastore");
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                id: post.id,
                title: post.title,
                description: post.description,
                shortDescription: post.shortDescription,
                tags: post.tags ? post.tags.split(',') : [],
                isPublished: post.isPublished,
                publishedDate: post.publishedDate,
                files: postFilesRes,
                createdBy: postedByArr,
                createdDate: post.createdDate,
                lastUpdatedBy: updatedByArr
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

exports.changePublishStatus = async (req, res) => {
    try {

        const postId = req.params.id;
        const postObj = await Post.findOne({ id: postId, deletedDate: null });

        if (postObj) {
            const isPublished = postObj.isPublished??false;
            if(isPublished) {
                const updateData = {
                    publishedDate: null,
                    isPublished: false
                };
                await Post.findOneAndUpdate({ id: postId }, { $set: updateData }, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
                return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                    message: "Unpublished"
                }));
            } else {
                const updateData = {
                    publishedDate: new Date(),
                    isPublished: true
                };
                await Post.findOneAndUpdate({ id: postId }, { $set: updateData }, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
                return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                    message: "Published"
                }));
            }
        } else {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewValues", exception.message));
    }

}

exports.setAsCover = async (req, res) => {
    try {

        const postId = req.params.id;
        const fileId = req.params.fileId;
        const coverFileData = await File.findOne({ id: fileId, deletedDate : null }).exec();
        const postObj = await Post.findOne({ id: postId, deletedDate: null });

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
