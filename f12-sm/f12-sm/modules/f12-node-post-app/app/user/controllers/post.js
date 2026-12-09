
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../../utils/response-util');
const { Logger } = require('../../../../../utils/logger');
const Post = require('../../../models/Post');
const Report = require('../../../models/Reports');
const { getUuid } = require('../../../../../utils/database-util');
const User = require("../../../../f12-node-user-app/models/User");
const Connect = require("../../../../f12-node-user-app/models/Connect");
const logger = new Logger(process.env.LOG_LEVEL);
const { getFileUrl, getSignedGetUrl, getAllFilesByReference, totalFileSizeByUser } = require('../../../../../utils/image-upload-service');
const File = require('../../../../../models/File');
const Like = require("../../../../f12-node-user-app/models/Like");
const Comment = require("../../../../f12-node-user-app/models/Comment");
//const OrganizationStaffLink = require("../../../../f12-node-organization-app/models/OrganizationStaffLink");
const Organization = require("../../../../f12-node-organization-app/models/Organization");

exports.addNewPost = async (req, res) => {
    try {

        const user = await User.findOne({ id : req.user.id }).select('id').exec();
        const postReq = new Post({
            id: getUuid(),
            title: req.body.title,
            description: req.body.description,
            shortDescription: req.body.shortDescription,
            tags: req.body.tags,
            type: 'PLAYER',
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(),
            postedBy: user._id,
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

exports.myPosts = async (req, res) => {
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
            query.title = new RegExp(searchString, 'i');
        }
        if (req.query.tags) {
            searchString = req.query.tags.trim();
            query.tags = new RegExp(searchString, 'i');
        }

        const type = req.query.type;
        const fields = 'id title shortDescription tags isPublished publishedDate createdDate createdBy isEdited lastUpdatedDate';
        let userIds = [];
        if (type !== 'other-post') {
            userIds = [req.user.id];
        }
        let orgUsers = [];
        if (type !== 'my-post') {
            //get Admin users
            const users = await User.find({ roles: {$in: ['ADMIN', 'SUPER_ADMIN']}, isActive: true }).select('id').exec();
            if (users.length) {
                userIds = userIds.concat(users.map((myObj) => myObj.id));
            }
            //get Connected users
            let connectQuery = {
                createdBy: req.user.id,
                deletedDate: null,
                status: 'ACCEPTED'
            }
            const connections = await Connect.find(connectQuery).populate('user').exec();
            if (connections.length) {
                const connectUsers = connections.map((myObj) => myObj.user.get('id'));
                userIds = userIds.concat(connectUsers);
            }

            const loginData = await User.findOne({ id: req.user.id }).populate('organization');
            const orgId = loginData.organization?.get('id')??'';
            if (orgId) {
                //get Org staffs
                let orgMemQuery = {
                    orgId: orgId,
                    deletedDate: null
                }
                /*const orgMembers = await OrganizationStaffLink.find(orgMemQuery).populate('user').exec();
                if (orgMembers.length) {
                    for (let k = 0; k < orgMembers.length; k++) {
                        const orgUserItem = orgMembers[k].user;
                        if (orgUserItem) {
                            const orgUserId = orgUserItem?.get('id')??'';
                            if (orgUserId !== undefined) {
                                orgUsers.push(
                                    orgUserId
                                );
                            }
                        }
                    }
                }*/
                userIds = userIds.concat(orgUsers);
            }
        }
        query.createdBy = { '$in': userIds };
        query.deletedDate = null;
        const order = { lastUpdatedDate: -1 };
        const list = await Post.find(query).select(fields).sort(order).limit(limit).skip(skip).populate('postedBy').exec();

        const totalItems = await Post.countDocuments(query).exec();
        let responsePosts = [];

        for (let i = 0; i < list.length; i++) {
            let postedByArr = {};
            let isMyPost = false;
            if (list[i].postedBy?.profile) {
                const postedById = list[i].postedBy.id;
                const roles = list[i].postedBy.roles;
                const orgMember = await OrganizationStaffLink.findOne({ user : list[i].postedBy }).populate('user').select('orgId').exec();
                if (orgMember) {
                    const orgId = orgMember.orgId;
                    const orgData = await Organization.findOne( { id : orgId }).select('id name');
                    postedByArr = {
                        'id': orgId,
                        'name': orgData.name,
                        'profileImageUrl': await getFileUrl(orgId, 'ORGANIZATION_IMAGE') ?? ''
                    }
                } else if (roles.indexOf('SUPER_ADMIN') !== -1) {
                    postedByArr = {
                        'id': postedById,
                        'name': 'MySportLink',
                        'profileImageUrl': 'https://www.mysportlink.com/assets/images/msl/app_icon.jpg'
                    }
                } else {
                    const firstName = list[i].postedBy.profile.get('firstName');
                    const lastName = list[i].postedBy.profile.get('lastName');
                    if (list[i].postedBy.id === req.user.id) {
                        isMyPost = true;
                    }
                    let name = firstName;
                    if (lastName) {
                        name = firstName + ' ' + lastName;
                    }
                    postedByArr = {
                        'id': list[i].postedBy.id,
                        'name': name,
                        'profileImageUrl': await getFileUrl(list[i].postedBy.id, 'PROFILE_IMAGE') ?? ''
                    }
                }
            }

            //get file list
            const files = await getAllFilesByReference(list[i].id, ['POST_IMAGE', 'POST_VIDEO']);
            const fileArr = {
                files: files,
                totalFiles: files.length
            }

            const likeQuery = {
                referenceId: list[i].id,
                reference: 'post',
                deletedDate: null
            };
            const likeCount = await Like.countDocuments(likeQuery).exec();

            let isLiked = false;
            const isLikedData = await Like.findOne( { referenceId : list[i].id, reference : 'post', 'createdBy' : req.user.id, deletedDate : null} ).select('id');
            if (isLikedData) {
                isLiked = true;
            }
            const commentQuery = {
                referenceId: list[i].id,
                reference: 'post',
                deletedDate: null
            };
            const commentCount = await Comment.countDocuments(commentQuery).exec();

            const reportedPosts = await Report.find({ status: 'ACTIVE', reference : 'post', referenceId : list[i].id, 'data.id' : req.user.id }).select('referenceId data');
            const reportedPostData = reportedPosts.map(item => item.data);
            let isReported = false;
            if (reportedPostData.length > 0) {
                isReported = true;
            }

            responsePosts.push({
                id: list[i].id,
                title: list[i].title,
                shortDescription: list[i].shortDescription,
                tags: list[i].tags ? list[i].tags.split(',') : [],
                isPublished: list[i].isPublished,
                publishedDate: list[i].publishedDate,
                isEdited: list[i].isEdited??false,
                lastUpdatedDate: list[i].lastUpdatedDate??null,
                isLiked: isLiked,
                isMyPost: isMyPost,
                isReported: isReported,
                media: fileArr,
                likes: likeCount,
                comments: commentCount,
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

        const post = await Post.findOne({ id: req.params.id, deletedDate: null }).populate('postedBy');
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
            const postFiles = await File.find({ imageType: { '$in': ['POST_IMAGE', 'POST_VIDEO'] }, referenceId: post.id, deletedDate: null });
            if (postFiles) {
                for (let i = 0; i < postFiles.length; i++) {
                    const item = postFiles[i];
                    //const postImageUrl = await getFileUrl(item.referenceId, 'POST_IMAGE');
                    const postImageUrl = await getSignedGetUrl(`${item.info?.get('name')}`, item.id);
                    postFilesRes.push({
                        id: item.id,
                        postImageUrl: postImageUrl,
                        height: item.info.get('height')??0,
                        width: item.info.get('width')??0
                    });
                }
            }

            let updatedByArr = {};
            const updatedUser = await User.findOne( { id: post.lastUpdatedBy }).select('id profile');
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

        const postData = await Post.findOne({ id: req.params.id, deletedDate: null }).select('id createdBy').exec();
        if (postData.createdBy !== req.user.id) {
            logger.info("You have no access to delete this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to delete this post"));
        }
        //get post files by post id
        const files = await File.find({ imageType: { '$in': ['POST_IMAGE', 'POST_VIDEO'] }, referenceId : postData.id, deletedDate : null}).select('id');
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

exports.changePublishStatus = async (req, res) => {
    try {

        const postId = req.params.id;
        const postObj = await Post.findOne({ id: postId, deletedDate: null }).select('createdBy isPublished');
        if (postObj.createdBy !== req.user.id) {
            logger.info("You have no access to publish / un publish this post");
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PostAccessDenied", "You have no access to publish / un publish this post"));
        }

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
