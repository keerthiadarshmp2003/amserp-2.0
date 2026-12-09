const multer = require('multer')
const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path')
const sizeOf = require('image-size')
const { getSignedGetUrl, getSignedPutUrl, getAllFilesOfUser, getFileSizeOfUserByType, getSizeOfFile, deleteFile, totalFileSizeByUser, getAllFilesByReference, getUserFileLimit } = require('../modules/f12-node-user-app/utils/image-upload-service');
let _s3Stream = null;
function getS3Stream() {
    if (!_s3Stream) {
        _s3Stream = require('s3-upload-stream')(new AWS.S3({
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION
        }));
    }
    return _s3Stream;
}
const { Logger } = require('../modules/f12-node-user-app/utils/logger');
const { RESPONSE_CODES, createErrorResp, createSuccessResponse } = require('../modules/f12-node-user-app/utils/response-util');
const File = require('../models/File');
const Homework = require('../models/Homework');
const Classwork = require('../models/Classwork');
const Student = require('../models/Student');
const StudyMaterial = require('../models/StudyMaterial');
const logger = new Logger(process.env.LOG_LEVEL);
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const User = require("../modules/f12-node-user-app/models/User");
const { getUuid } = require("../modules/f12-node-user-app/utils/database-util");
const Academics = require("../models/Academics");
const {sendNotification} = require("../modules/f12-node-user-app/utils/notification-util");
const {getLatestAcademicYear,getTemplate, mapWildcard} = require("../cms/library/base");
const {createCampaign, notifyGuardian} = require("../cms/queue/sendNotification");

const fileStorage = multer.diskStorage({
    filename(req, file, cb) {
        cb(null, `${new Date().toISOString().replace(/:/g, '_')}${path.extname(file.originalname)}`)
    }
})
const videoUpload = multer({ storage: fileStorage }).single('file')
const multiUpload = multer({ storage: fileStorage }).array('file');

/**
 * Available options as query parameters:
 *  imageType (optional) - default: PUBLIC_IMAGE (PUBLIC_IMAGE/PRIVATE_IMAGE/PROFILE_IMAGE)
 *  referenceId (required)
 *  createThumbnail (optional) - default: false (false/true)
 *  thumbnailFormat (optional) - default: jpg (jpg/png)
 *  videoDuration (optional) - default: undefined (numberInSeconds/undefined)
 *  publicImage (optional) - default: false (false/true)
 */
exports.uploadFileInParts = async (req, res) => {

    videoUpload(req, res, async error => {

        if (error) {
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FileNotAdded", error.message));
        }

        if (!req.file) {
            logger.error("File doesnt exist in request");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidRequestBody", "Invalid request body"));
        }

        if (!req.query.referenceId) {
            logger.info("Reference ID is required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Reference ID is required"));
        }

        const key = (req.query.imageType || 'PUBLIC_IMAGE') + '/' + req.file.filename;
        const makePublic = req.query.makePublic ?? false;

        if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
            try {
                const uploadsBase = path.join(__dirname, '..', 'uploads');
                const destPath = path.join(uploadsBase, key);
                fs.mkdirSync(path.dirname(destPath), { recursive: true });
                fs.copyFileSync(req.file.path, destPath);
                const imageType = req.query.imageType || 'PUBLIC_IMAGE';
                let referenceId = req.query.referenceId;
                if (imageType === 'PROFILE_IMAGE') {
                    referenceId = referenceId ?? req.user?.id;
                }
                const fileSize = fs.statSync(destPath).size;
                const fileSizeInMB = fileSize / (1024 ** 2);
                const userArr = await User.findOne({ id: req.user.id }).select('usedSize');
                const usedSize = userArr?.usedSize ?? 0;
                const nextUploadSize = parseFloat(usedSize) + parseFloat(fileSizeInMB);
                const academicData = await Academics.findOne({ isActive: true, deletedDate: null, orgId: req.user.orgId }).select('id').sort({ createdDate: -1 });
                let fileRequestObj = {
                    id: uuidv4(),
                    userId: req.user?.id,
                    referenceId: referenceId,
                    groupId: academicData?.id,
                    title: req.query.title ? req.query.title : '',
                    description: req.query.description ? req.query.description : '',
                    info: {
                        name: key,
                        contentType: req.file.mimetype,
                        size: fileSize,
                        isPublicFile: makePublic,
                        thumbnail: {}
                    },
                    imageType: imageType,
                    createdDate: new Date()
                };
                if (imageType !== 'HOMEWORK_DOC' && imageType !== 'STUDENT_MARK_DOC' && imageType !== 'CLASSWORK_DOC'
                    && imageType !== 'STUDY_MATERIAL_DOC' && imageType !== 'TIMETABLE_DOC' && imageType !== 'SYLLABUS_DOC'
                    && imageType !== 'WITHDRAW_DOC' && imageType !== 'STUDENTS_IMPORT_DOC') {
                    try {
                        const dimensions = sizeOf(req.file.path);
                        fileRequestObj.info.height = dimensions.height;
                        fileRequestObj.info.width = dimensions.width;
                    } catch (_dimErr) {}
                }
                const savedFile = await new File(fileRequestObj).save();
                const signedUrl = await getSignedGetUrl(key, savedFile.id);
                res.setHeader('url', signedUrl);
                await User.findOneAndUpdate({ id: req.user.id }, { $set: { usedSize: nextUploadSize } }, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    fileName: key,
                    url: signedUrl,
                    thumbUrl: signedUrl,
                    title: savedFile.title ?? null,
                    type: `${path.extname(req.file.originalname)?.substr(1)}`,
                    usedSize: nextUploadSize
                }));
            } catch (localErr) {
                logger.error(localErr);
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalError", localErr.message));
            }
        }

        const read = fs.createReadStream(req.file.path);

        let uploadRequestObject = {
            "Bucket": process.env.AWS_BUCKET_NAME,
            "Key": req.query.imageType+'/'+req.file.filename,
            "ContentType": req.file.mimetype
        };
        if (makePublic) {
            logger.debug("Creating public file");
            uploadRequestObject['ACL'] = "public-read";
        }
        let upload = getS3Stream().upload(uploadRequestObject);

        upload.maxPartSize(20971520); // 20 MB
        upload.concurrentParts(5);

        upload.on('error', function (error) {
            logger.error(error);
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalError", "Error on uploading file"));
        });

        upload.on('part', function (details) {
            logger.debug(details);
        });

        upload.on('uploaded', async function (details) {
            logger.debug(details);

            let imageType = '', thumbUrl = '', todoId = '';
            if (req.query.imageType) {
                imageType = req.query.imageType;
            }
            let referenceId = req.query.referenceId;
            if (imageType === 'PROFILE_IMAGE') {
                referenceId = referenceId??req.user?.id;
            }

            if (imageType === 'TOURNAMENT_DOCUMENT') {
                if (req.file.mimetype !== 'application/pdf') {
                    logger.info("Please upload pdf file");
                    return res.status(RESPONSE_CODES.OK).json(createErrorResp("UnsupportedFileType", "Please upload pdf file"));
                }
            }
            const createThumbnail = req.query.createThumbnail??true;
            const fileTypeVal = `${path.extname(req.file.originalname)?.substr(1)}`
            const fileSize = await getSizeOfFile(details.Key);
            const fileSizeInMB = fileSize / (1024 ** 2);
            const userArr = await User.findOne({ id: req.user.id }).select('usedSize');
            const usedSize = userArr.usedSize??0;
            let nextUploadSize = fileSizeInMB;
            if (usedSize) {
                nextUploadSize = parseFloat(usedSize) + parseFloat(fileSizeInMB);
            }

            if (createThumbnail
                && fileTypeVal !== 'mp4'
                && fileTypeVal !== 'mov'
                && fileTypeVal !== 'avi'
                && fileTypeVal !== 'wmv'
            ) {
                const thumbRead = fs.createReadStream(req.file.path);
                const thumbUpload = getS3Stream().upload({
                    "Bucket": process.env.AWS_BUCKET_NAME,
                    "Key": `thumb_${details.Key}`,
                    "ContentType": req.file.mimetype,
                    "ACL": "public-read"
                });

                if (imageType !== 'HOMEWORK_DOC' && imageType !== 'STUDENT_MARK_DOC' && imageType !== 'CLASSWORK_DOC'
                    && imageType !== 'STUDY_MATERIAL_DOC' && imageType !== 'TIMETABLE_DOC' && imageType !== 'SYLLABUS_DOC'
                    && imageType !== 'STUDENTS_IMPORT_DOC' && imageType !== 'WITHDRAW_DOC') {
                    const {thumbWidth, thumbHeight} = getWidthAndHeightByImageType(imageType);
                    let thumbnailImage;
                    if (req.query.thumbnailFormat && req.query.thumbnailFormat === 'png') {
                        thumbnailImage = sharp().resize(thumbWidth, thumbHeight).png();
                    } else {
                        thumbnailImage = sharp().resize(thumbWidth, thumbHeight).jpeg();
                    }
                    thumbRead.pipe(thumbnailImage).pipe(thumbUpload);
                    thumbUrl = `https://${process.env.CLOUD_FRONT_URL}thumb_${details.Key}`
                }
            }

            //GET LATEST ACADEMIC ID
            const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : req.user.orgId }).select('id').sort({'createdDate' : -1});
            let fileRequestObj = {
                id: uuidv4(),
                userId: req.user?.id,
                referenceId: referenceId,
                groupId: academicData.id,
                title: req.query.title ? req.query.title : '',
                description: req.query.description ? req.query.description : '',
                info: {
                    name: details.Key,
                    contentType: req.file.mimetype,
                    size: fileSize,
                    isPublicFile: makePublic,
                    thumbnail: {}
                },
                imageType: imageType ? imageType : 'PRIVATE_IMAGE',
                createdDate: new Date()
            }

            if (createThumbnail) {
                const thumbFileSize = await getSizeOfFile(`thumb_${details.Key}`);
                fileRequestObj.info['thumbnail'] = {
                    name: `thumb_${details.Key}`,
                    size: thumbFileSize
                }
            }

            if (imageType !== 'HOMEWORK_DOC' && imageType !== 'STUDENT_MARK_DOC' && imageType !== 'CLASSWORK_DOC'
                && imageType !== 'STUDY_MATERIAL_DOC' && imageType !== 'TIMETABLE_DOC' && imageType !== 'SYLLABUS_DOC'
                && imageType !== 'WITHDRAW_DOC'
                && imageType !== 'STUDENTS_IMPORT_DOC') {
                const dimensions = sizeOf(req.file.path);
                const fileHeight = dimensions.height;
                const fileWidth = dimensions.width;
                fileRequestObj.info.height = fileHeight;
                fileRequestObj.info.width = fileWidth;
            }

            const fileRequest = new File(fileRequestObj);
            const savedFile = await fileRequest.save();
            let signedUrl = '';
            if (makePublic) {
                signedUrl = `https://${process.env.CLOUD_FRONT_URL}${details.Key}`;
            } else {
                signedUrl = await getSignedGetUrl(details.Key, savedFile.id);
            }
            res.setHeader('url', signedUrl);
            //Update used file size of user
            await User.findOneAndUpdate({ id: req.user.id }, { $set: { usedSize: nextUploadSize } }, {
                new: true, upsert: false, useFindAndModify: false
            }).exec();

            //Save fileIds to Homework/Classwork/Study material
            if (imageType === 'HOMEWORK_DOC' || imageType === 'CLASSWORK_DOC' || imageType === 'STUDY_MATERIAL_DOC') {
                let fileIds = '';
                switch (imageType) {
                    case 'HOMEWORK_DOC':
                        const homework = await Homework.findOne({id: referenceId}).select('fileIds');
                        fileIds = homework?.fileIds??[];
                        if (fileIds.length) {
                            fileIds.push(savedFile.id);
                        } else {
                            fileIds = savedFile.id;
                        }
                        await Homework.findOneAndUpdate({id: referenceId}, {$set: {fileIds: fileIds}}, {
                            new: true, upsert: false, useFindAndModify: false
                        }).exec();
                        break;
                    case 'CLASSWORK_DOC':
                        const classwork = await Classwork.findOne({id: referenceId}).select('fileIds');
                        fileIds = classwork.fileIds;
                        if (fileIds.length) {
                            fileIds.push(savedFile.id);
                        } else {
                            fileIds = savedFile.id;
                        }
                        await Classwork.findOneAndUpdate({id: referenceId}, {$set: {fileIds: fileIds}}, {
                            new: true, upsert: false, useFindAndModify: false
                        }).exec();
                        break;
                    case 'STUDY_MATERIAL_DOC':
                        const studyMaterial = await StudyMaterial.findOne({id: referenceId}).select('fileIds');
                        fileIds = studyMaterial.fileIds;
                        if (fileIds.length) {
                            fileIds.push(savedFile.id);
                        } else {
                            fileIds = savedFile.id;
                        }
                        await StudyMaterial.findOneAndUpdate({id: referenceId}, {$set: {fileIds: fileIds}}, {
                            new: true, upsert: false, useFindAndModify: false
                        }).exec();
                        break;
                }

            }

            //Send Push Notification
            if (imageType === 'SYLLABUS_DOC' || imageType === 'TIMETABLE_DOC') {
                const userData = await User.findOne({id: req.user.id}).select('firstName lastName');
                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                const academicYear = getLatestAcademicYear(req.user.orgId);
                const academicYearId = academicYear.id;
                const studentList = await Student.findOne({
                    classId: req.body.referenceId,
                    deletedDate: null,
                    isWithdraw: false,
                    academicYearId: academicYearId
                }).select('id _id firstName middleName lastName classId divisionId').populate('parent', 'firstName lastName phoneNumber');
                //FOR SENDING WHATSAPP MESSAGE
                let result = [];
                for (let i = 0; i < studentList.length; i++) {
                    result.push({
                        id: studentList[i].id,
                        studentName: studentList[i].firstName,
                        guardianName: studentList[i].parent.get('firstName'),
                        guardianPhone: studentList[i].parent.get('phoneNumber')
                    })
                }

                const studentIds = studentList.map(item => item.id);
                const date = new Date();
                if (imageType === 'SYLLABUS_DOC') {
                    let body = 'Syllabus updated';
                    //GET TEMPLATE
                    const templateData = await getTemplate(req.user.orgId, 'syllabus');
                    let titleVal = 'Syllabus has been updated';
                    if (templateData) {
                        const wildcardValues = {
                            title: req.query.title
                        };
                        body = await mapWildcard(templateData.description, wildcardValues);
                        titleVal = await mapWildcard(templateData.name, wildcardValues);
                    }
                    for (let i = 0; i < studentList.length; i++) {
                        sendNotification('SYLLABUS_NOTIFICATION', studentList[i].id, userName, titleVal, '', body, studentList[i].classId, studentList[i].divisionId);
                    }
                    //Add to campaign
                    const campaignArr = {
                        orgId: req.user.orgId,
                        name: titleVal,
                        topic: titleVal,
                        type: 'sms',
                        content: body,
                        scheduledDate: date.toISOString().split('T')[0],
                        time: date.toISOString().split('T')[1].split('.')[0],
                        description: body,
                        totalCount: result.length,
                        item: result,
                        createdBy: req.user.id
                    }
                    const savedCampaign = await createCampaign(campaignArr);
                    await notifyGuardian(savedCampaign.id, studentIds.split(','), req.user.orgId, savedCampaign.item, req.user.id);
                } else if (imageType === 'TIMETABLE_DOC') {
                    let body = 'Time table has been updated';
                    //GET TEMPLATE
                    const templateData = await getTemplate(req.user.orgId, 'timetable');
                    let titleVal = 'Time table updated';
                    if (templateData) {
                        const wildcardValues = {
                            title: req.query.title
                        };
                        body = await mapWildcard(templateData.description, wildcardValues);
                        titleVal = await mapWildcard(templateData.name, wildcardValues);
                    }
                    for (let i = 0; i < studentList.length; i++) {
                        sendNotification('TIMETABLE_NOTIFICATION', studentList[i].id, userName, titleVal, '', body, studentList[i].classId, studentList[i].divisionId);
                    }
                    //Add to campaign
                    const campaignArr = {
                        orgId: req.user.orgId,
                        name: titleVal,
                        topic: titleVal,
                        type: 'sms',
                        content: body,
                        scheduledDate: date.toISOString().split('T')[0],
                        time: date.toISOString().split('T')[1].split('.')[0],
                        description: body,
                        totalCount: studentIds.length,
                        item: result,
                        createdBy: req.user.id
                    }
                    const savedCampaign = await createCampaign(campaignArr);
                    await notifyGuardian(savedCampaign.id, studentIds.split(','), req.user.orgId, savedCampaign.item, req.user.id);
                }
            }
            res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                fileName: details.Key,
                url: signedUrl,
                thumbUrl: thumbUrl,
                title: savedFile.title??null,
                type: `${path.extname(req.file.originalname)?.substr(1)}`,
                usedSize: nextUploadSize
            }));

        });

        read.pipe(upload);
    })

}


exports.multiUploadFile = async (req, res) => {

    multiUpload(req, res, async error => {

        if (error) {
            return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FileNotAdded", error.message));
        }
        const files = req.files;
        if (!req.query.referenceId) {
            logger.info("Reference ID is required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Reference ID is required"));
        }
        for (const file of files) {
            const key = (req.query.imageType || 'PUBLIC_IMAGE') + '/' + file.filename;
            const makePublic = req.query.makePublic ?? false;

            if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
                const uploadsBase = path.join(__dirname, '..', 'uploads');
                const destPath = path.join(uploadsBase, key);
                fs.mkdirSync(path.dirname(destPath), { recursive: true });
                fs.copyFileSync(file.path, destPath);
                const imageType = req.query.imageType || 'PRIVATE_IMAGE';
                let referenceId = req.query.referenceId;
                if (imageType === 'PROFILE_IMAGE') {
                    referenceId = req.user?.id;
                }
                const fileSize = fs.statSync(destPath).size;
                const fileSizeInMB = fileSize / (1024 ** 2);
                const userArr = await User.findOne({ id: req.user.id }).select('usedSize');
                const usedSize = userArr?.usedSize ?? 0;
                const nextUploadSize = parseFloat(usedSize) + parseFloat(fileSizeInMB);
                let fileRequestObj = {
                    id: uuidv4(),
                    userId: req.user?.id,
                    referenceId: referenceId,
                    title: req.query.title ? req.query.title : '',
                    description: req.query.description ? req.query.description : '',
                    info: {
                        name: key,
                        contentType: file.mimetype,
                        size: fileSize,
                        isPublicFile: makePublic,
                        thumbnail: {}
                    },
                    imageType: imageType,
                    createdDate: new Date()
                };
                if (file.mimetype !== 'application/pdf') {
                    try {
                        const dimensions = sizeOf(file.path);
                        fileRequestObj.info.height = dimensions.height;
                        fileRequestObj.info.width = dimensions.width;
                    } catch (_dimErr) {}
                }
                await new File(fileRequestObj).save();
                await User.findOneAndUpdate({ id: req.user.id }, { $set: { usedSize: nextUploadSize } }, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
                continue;
            }

            const read = fs.createReadStream(file.path);

            let uploadRequestObject = {
                "Bucket": process.env.AWS_BUCKET_NAME,
                "Key": req.query.imageType + '/' + file.filename,
                "ContentType": file.mimetype
            };
            if (makePublic) {
                logger.debug("Creating public file");
                uploadRequestObject['ACL'] = "public-read";
            }
            let upload = getS3Stream().upload(uploadRequestObject);

            upload.maxPartSize(20971520); // 20 MB
            upload.concurrentParts(5);

            upload.on('error', function (error) {
                logger.error(error);
                return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("InternalError", "Error on uploading file"));
            });

            upload.on('part', function (details) {
                logger.debug(details);
            });

            upload.on('uploaded', async function (details) {
                logger.debug(details);

                let imageType = '', thumbUrl = '', todoId = '';
                if (req.query.imageType) {
                    imageType = req.query.imageType;
                }
                let referenceId = req.query.referenceId;
                if (imageType === 'PROFILE_IMAGE') {
                    referenceId = req.user?.id;
                }

                if (imageType === 'TOURNAMENT_DOCUMENT') {
                    if (file.mimetype !== 'application/pdf') {
                        logger.info("Please upload pdf file");
                        return res.status(RESPONSE_CODES.OK).json(createErrorResp("UnsupportedFileType", "Please upload pdf file"));
                    }
                }
                const createThumbnail = req.query.createThumbnail ?? true;
                const fileTypeVal = `${path.extname(file.originalname)?.substr(1)}`
                const fileSize = await getSizeOfFile(details.Key);
                const fileSizeInMB = fileSize / (1024 ** 2);
                const userArr = await User.findOne({id: req.user.id}).select('usedSize');
                const usedSize = userArr.usedSize ?? 0;
                let nextUploadSize = fileSizeInMB;
                if (usedSize) {
                    nextUploadSize = parseFloat(usedSize) + parseFloat(fileSizeInMB);
                }
                let fileRequestObj = {
                    id: uuidv4(),
                    userId: req.user?.id,
                    referenceId: referenceId,
                    title: req.query.title ? req.query.title : '',
                    description: req.query.description ? req.query.description : '',
                    info: {
                        name: details.Key,
                        contentType: file.mimetype,
                        size: fileSize,
                        isPublicFile: makePublic,
                        thumbnail: {}
                    },
                    imageType: imageType ? imageType : 'PRIVATE_IMAGE',
                    createdDate: new Date()
                }
                if (file.mimetype !== 'application/pdf') {
                    const dimensions = sizeOf(file.path);
                    const fileHeight = dimensions.height;
                    const fileWidth = dimensions.width;
                    fileRequestObj.info.height = fileHeight;
                    fileRequestObj.info.width = fileWidth;
                }

                const fileRequest = new File(fileRequestObj);
                const savedFile = await fileRequest.save();
                //Update used file size of user
                await User.findOneAndUpdate({id: req.user.id}, {$set: {usedSize: nextUploadSize}}, {
                    new: true, upsert: false, useFindAndModify: false
                }).exec();
              /*  res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    fileName: details.Key,
                    url: signedUrl,
                    thumbUrl: thumbUrl,
                    title: savedFile.title ?? null,
                    type: `${path.extname(file.originalname)?.substr(1)}`,
                    usedSize: nextUploadSize
                }));*/

            });

            read.pipe(upload);
        }
        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
           "m" : "Files updated successfully"
        }));
    })
};

exports.getFileUrlForUpload = async (req, res) => {
    try {
        if (!req.body.referenceId) {
            logger.info("Reference ID is required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Reference ID is required"));
        }
        let fileType = '', imageType = '';
        if (req.query.fileType) {
            fileType = req.query.fileType;
        }
        if (req.query.imageType) {
            imageType = req.query.imageType;
        }

        if (!fileType) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "File type is mandatory to create URL"));
        }

        const fileValidation = await validateFileUploadRequest(fileType, imageType);
        if (!fileValidation) {
            logger.info("File validation failed");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "File Validation failed"));
        }
        let contentType = getContentTypeForFileType(fileType);
        if (!contentType) {
            res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Only jpg/jpeg/png/mp4/mov/avi/wmv file types are supported"));
            return;
        }

        let dateIso = new Date().toISOString();
        dateIso = dateIso.replace(/:/g, '_');
        const jpgUrl = await getSignedPutUrl(`${dateIso}.${fileType}`, `${contentType}`);
        let fileRequest = new File({
            id: uuidv4(),
            userId: req.user?.id,
            description: '',
            referenceId: req.body.referenceId,
            groupId: req.body.academicId,
            info: {
                name: `${dateIso}.${fileType}`,
                contentType: `${contentType}`
            },
            imageType: imageType ? imageType.toUpperCase() : 'PUBLIC_IMAGE',
            createdDate: new Date()
        });
        await fileRequest.save();
        res.status(RESPONSE_CODES.OK).json({
            success: true,
            data: {
                fileName: `${dateIso}.${fileType}`,
                url: jpgUrl,
                type: `${fileType}`
            }
        });
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UrlNotRetrieved", exception.message));
    }
}

exports.uploadMultipleFiles = async (req, res) => {
    try {
        if (!req.body.referenceId) {
            logger.info("Reference ID is required");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Reference ID is required"));
        }
        let fileType = '', imageType = '';
        if (req.query.fileType) {
            fileType = req.query.fileType;
        }
        if (req.query.imageType) {
            imageType = req.query.imageType;
        }

        if (!fileType) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "File type is mandatory to create URL"));
        }

        const fileValidation = await validateFileUploadRequest(fileType, imageType);
        if (!fileValidation) {
            logger.info("File validation failed");
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "File Validation failed"));
        }
        let contentType = getContentTypeForFileType(fileType);
        if (!contentType) {
            res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("UrlNotRetrieved", "Only jpg/jpeg/png/mp4/mov/avi/wmv file types are supported"));
            return;
        }

        let dateIso = new Date().toISOString();
        dateIso = dateIso.replace(/:/g, '_');
        const jpgUrl = await getSignedPutUrl(`${dateIso}.${fileType}`, `${contentType}`);
        let fileRequest = new File({
            id: uuidv4(),
            userId: req.user?.id,
            description: '',
            referenceId: req.body.referenceId,
            groupId: req.body.academicId,
            info: {
                name: `${dateIso}.${fileType}`,
                contentType: `${contentType}`
            },
            imageType: imageType ? imageType.toUpperCase() : 'PUBLIC_IMAGE',
            createdDate: new Date()
        });
        await fileRequest.save();
        res.status(RESPONSE_CODES.OK).json({
            success: true,
            data: {
                fileName: `${dateIso}.${fileType}`,
                url: jpgUrl,
                type: `${fileType}`
            }
        });
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("UrlNotRetrieved", exception.message));
    }
}

exports.getFileDetailsByFileName = async (req, res) => {
    try {
        let fileName = '';
        if (req.query.fileName) {
            fileName = req.query.fileName;
        }

        if (!fileName) {
            res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FileNotRetrieved", "File name is mandatory to fetch file"));
            return;
        }

        const retrievedFile = await File.findOne({ 'info.name': fileName, deletedDate : null }).exec();
        if (!retrievedFile) {
            logger.info(`File could not be retrieved ${fileName}`);
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("FileNotRetrieved", "Requested file not found"));
        }
        let fileUrl = '';
        fileUrl = await getSignedGetUrl(`${retrievedFile.info?.get('name')}`, retrievedFile.id);
        let fileSize = retrievedFile.info.get('size') ? retrievedFile.info.get('size') : undefined;
        if (!fileSize) {
            fileSize = await getSizeOfFile(fileName);
            await File.findOneAndUpdate({ _id: retrievedFile._id, deletedDate : null }, { $set: { 'info.size': fileSize } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        }
        res.status(RESPONSE_CODES.OK).json({
            success: true,
            data: {
                id: retrievedFile.id,
                userId: retrievedFile.userId,
                description: retrievedFile.description,
                referenceId: retrievedFile.referenceId,
                title: retrievedFile.title,
                info: retrievedFile.info,
                url: fileUrl,
                imageType: retrievedFile.imageType,
                createdDate: retrievedFile.createdDate,
                size: fileSize
            }
        });
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FileNotRetrieved", exception.message));
    }
}

exports.deleteFileDetailsByFileName = async (req, res) => {
    try {
        let fileName = '';
        if (req.query.fileName) {
            fileName = req.query.fileName;
        }

        if (!fileName) {
            res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FileNotRetrieved", "File name is mandatory to delete file"));
            return;
        }
        const fileSize = await getSizeOfFile(fileName);

        const isFileDeleted = await deleteFile(fileName);
        //const retrievedFile = await File.findOneAndDelete({ 'info.name': fileName }).exec();
        const dataToUpdate = {
            deletedDate: new Date(),
            deletedBy: req.user.id
        }
        const retrievedFile = await File.findOneAndUpdate({ 'info.name': fileName, deletedDate : null }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (!retrievedFile) {
            logger.info(`File could not be retrieved ${fileName}`);
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("FileNotRetrieved", "Requested file not found"));
        }
        const userArr = await User.findOne({ id: req.user.id }).select('usedSize');
        const usedSize = userArr.usedSize??0;
        const fileSizeInKb = fileSize / 1024;
        const fileSizeInMB = fileSizeInKb / 1024;
        let updatedFileSize = parseFloat(usedSize) - parseFloat(fileSizeInMB);
        if (updatedFileSize === '') {
            updatedFileSize = 0;
        }
        await User.findOneAndUpdate({ id: req.user.id }, { $set: { usedSize: updatedFileSize } }, {
            new: true, upsert: false, useFindAndModify: false
        }).exec();

        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({ message: "File deleted successfully" }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FileNotRetrieved", exception.message));
    }
}

exports.getFilesListByUser = async (req, res) => {
    try {

        let userId = '', imageType = '', limit = 0, skip = 0;

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.userId) {
            userId = req.query.userId;
        }
        if (req.query.imageType) {
            imageType = req.query.imageType;
        }
        if (!userId) {
            userId = req.user.id;
        }
        let makePublic = req.query.makePublic;
        let query = { userId: userId, deletedDate : null }, imageTypeToFetch = '';
        if (req.query.imageType) {
            imageTypeToFetch = req.query.imageType.trim().toUpperCase().split(',');
            query.imageType = { '$in': imageTypeToFetch };
        }
        const files = await getAllFilesOfUser(userId, '', makePublic, limit, skip, imageTypeToFetch);
        const fileCount = await File.countDocuments(query);
        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            files: files
        }, {
            totalFiles: fileCount
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FilesNotRetrieved", exception.message));
    }
}

exports.getFilesInfoByUser = async (req, res) => {
    try {

        const userId = req.user.id;
        const videoFileSize = await getFileSizeOfUserByType(userId, ['SKILL_VIDEO']);
        const imageFileSize = await getFileSizeOfUserByType(userId, ['JOURNAL_MY_PHOTO']);
        const fileLimit = await getUserFileLimit(userId);
        const usedSize = parseFloat(videoFileSize) + parseFloat(imageFileSize);

        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            fileLimit: fileLimit,
            usedSize: usedSize,
            reminingSize: fileLimit - usedSize,
            videoFileSize: videoFileSize,
            imageFileSize: imageFileSize
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FilesNotRetrieved", exception.message));
    }
}

exports.getFilesListByReference = async (req, res) => {
    try {
        let referenceId = '', imageType = '';
        if (req.query.referenceId) {
            referenceId = req.query.referenceId;
        }
        if (req.query.imageType) {
            imageType = req.query.imageType;
        }

        const files = await getAllFilesByReference(referenceId, imageType);
        res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            files: files
        }, {
            totalFiles: files.length
        }));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FilesNotRetrieved", exception.message));
    }
}

function getContentTypeForFileType(fileType) {
    let contentType = '';
    if (fileType === 'jpg' || fileType === 'jpeg') {
        contentType = 'image/jpeg';
    } else if (fileType === 'png') {
        contentType = 'image/png';
    } else if (fileType === 'mp4') {
        contentType = 'video/mp4';
    } else if (fileType === 'mov' || fileType === 'qt') {
        contentType = 'video/quicktime';
    } else if (fileType === 'avi') {
        contentType = 'video/x-msvideo';
    } else if (fileType === 'wmv') {
        contentType = 'video/x-ms-wmv';
    }
    return contentType;
}

function getWidthAndHeightByImageType(imageType) {

    let heightWidth = {};
    switch (imageType) {

        case 'PROFILE_IMAGE':
            heightWidth = {thumbWidth: 50, thumbHeight: 50}
            break;
        default:
            heightWidth = {thumbWidth: 50, thumbHeight: 50}
    }

    return heightWidth;
}

function validateFileUploadRequest(fileType, imageType) {
    // TODO: Any validations to be done
    return true;
}

exports.likeFile = async (req, res) => {
    try {

        const fileId = req.params.id;
        const fileData = await File.findOne({ id : fileId, deletedDate : null }).select('_id id groupId likeCount like');
        const likeCount = fileData.likeCount;
        const likeArr = fileData.like??[];

        if (likeArr) {
            const index = likeArr.findIndex(i => i.createdBy === req.user.id);
            if (index >= 0) {
                likeArr.splice(index, 1);
                await File.findOneAndUpdate({ id : fileData.id, deletedDate : null },
                    { $set: { likeCount : likeCount-1, like : likeArr } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            } else {
                likeArr.push({
                    id : getUuid(),
                    createdBy: req.user.id
                });
                await File.findOneAndUpdate({ id : fileData.id, deletedDate : null },
                    { $set: { likeCount : likeCount+1, like : likeArr } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            }
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Liked successfully"
        }));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}
