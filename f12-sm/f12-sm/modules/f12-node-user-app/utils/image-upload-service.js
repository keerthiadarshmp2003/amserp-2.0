const fs = require('fs');
const path = require('path');
const AWS = require('aws-sdk');
const File = require('../../../models/File');
const pretty = require('prettysize');
const User = require('../models/User');

function isLocalStorageMode() {
    return process.env.IS_LOCAL_ENVIRONMENT === 'true';
}

function getLocalUploadsDir() {
    const dir = path.resolve(__dirname, '..', '..', '..', 'uploads');
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}

function getLocalPublicUrl(fileName) {
    const base = (process.env.LOCAL_BASE_URL || `http://localhost:${process.env.PORT || 3010}`).replace(/\/$/, '');
    const normalized = String(fileName).replace(/^\/+/, '').replace(/^uploads\//, '');
    return `${base}/uploads/${normalized}`;
}

/**
 * This function will return a signed URL for uploading image/video files
 * Use the returned URL with "PUT" type to upload anything
 * @param {String} fileName 
 * @param {String} type 
 * @returns
 */
async function getSignedPutUrl(fileName, type) {
    try {
        if (isLocalStorageMode()) {
            const base = (process.env.LOCAL_BASE_URL || `http://localhost:${process.env.PORT || 3010}`).replace(/\/$/, '');
            return `${base}/file/local-upload?key=${encodeURIComponent(fileName)}`;
        }
        const s3 = new AWS.S3({
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION
        });
        return await s3.getSignedUrl('putObject', { Bucket: process.env.AWS_BUCKET_NAME, ContentType: type, Key: fileName });
    } catch (exception) {
        console.error(exception.message)
        return '';
    }
}

/**
 * This function will return a signed URL for any file, that's already in S3 bucket
 * @param {String} fileName 
 * @param {String} fileId
 * @returns
 */
async function getSignedGetUrl(fileName, fileId) {
    try {
        if (!fileName) return '';
        if (isLocalStorageMode()) {
            return getLocalPublicUrl(fileName);
        }
        if (fileId) {
            const fileData = await File.findOne({ id : fileId, deletedDate : null });
            const isPublicFile = fileData.info?.get('isPublicFile');
            if (isPublicFile === 'true') {
                return `https://${process.env.CLOUD_FRONT_URL}`+fileName;
            } else {
                const s3 = new AWS.S3({
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
                    region: process.env.AWS_REGION
                });
                const url = await s3.getSignedUrl('getObject', { Bucket: process.env.AWS_BUCKET_NAME, Key: fileName, Expires: 21600 });
                return url.replace(`https://${process.env.AWS_URL}`, `https://${process.env.CLOUD_FRONT_URL}`);
            }

        } else {
            const s3 = new AWS.S3({
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
                region: process.env.AWS_REGION
            });
            const url = await s3.getSignedUrl('getObject', {
                Bucket: process.env.AWS_BUCKET_NAME,
                Key: fileName,
                Expires: 21600
            });
            return url.replace(`https://${process.env.AWS_URL}`, `https://${process.env.CLOUD_FRONT_URL}`);
        }
    } catch (exception) {
        console.error(exception.message)
        return '';
    }
}

/**
 * This function will return signed URL for any file referenced by unique ID
 * @param {String} referenceId 
 * @param {String} imageType 
 * @returns
 */
async function getFileUrl(referenceId, imageType) {
    if (!imageType) {
        imageType = 'PUBLIC_IMAGE';
    }
    imageType = imageType.toUpperCase();
    const retrievedFile = await File.findOne({ referenceId: referenceId, imageType: imageType, deletedDate : null }).sort({ createdDate: -1 }).exec();
    if (retrievedFile) {
        return await getSignedGetUrl(`${retrievedFile.info?.get('name')}`, retrievedFile.id);
    } else {
        return '';
    }
}

/**
 * This function will return signed URL for any file id
 * @param {String} id
 * @returns
 */
async function getFileUrlById(id) {

    const retrievedFile = await File.findOne({ id: id, deletedDate : null }).select('info').exec();
    if (retrievedFile) {
        return await getSignedGetUrl(`${retrievedFile.info?.get('name')}`, retrievedFile.id);
    } else {
        return '';
    }
}

/**
 * This function will return all files and related information for one user
 * @param {String} userId 
 * @param {String} imageType 
 * @param {Boolean} makePublic
 * @param {Boolean} makePublic
 * @param {Number} limit
 * @param {Number} skip
 * @param {Array} imageTypes
 * @returns
 */
async function getAllFilesOfUser(userId, imageType, makePublic, limit, skip, imageTypes) {

    let returnItems = [];
    if (!userId) {
        return returnItems;
    }
    let query = { userId: userId, deletedDate : null };
    if (imageType) {
        query = { userId: userId, imageType: imageType, deletedDate : null };
    }
    if (imageTypes) {
        query.imageType = { '$in': imageTypes };
    }

    const files = await File.find(query).limit(limit).skip(skip).exec();
    for (let i = 0; i < files.length; i++) {
        let itemToPush = '';
        if (makePublic) {
            itemToPush = isLocalStorageMode()
                ? getLocalPublicUrl(files[i].info?.get('name'))
                : `https://${process.env.CLOUD_FRONT_URL}${files[i].info?.get('name')}`;
        } else {
            itemToPush = await getSignedGetUrl(`${files[i].info?.get('name')}`, files[i].id);
        }
        let fileSize = files[i].info.get('size') ? files[i].info.get('size') : undefined;
        if (!fileSize) {
            fileSize = await getSizeOfFile(files[i].info.get('name'));
            await File.findOneAndUpdate({ _id: files[i]._id, deletedDate : null }, { $set: { 'info.size': fileSize } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        }
        returnItems.push({
            id: files[i].id,
            referenceId: files[i].referenceId,
            title: files[i].title,
            description: files[i].description,
            info: {
                name: files[i].info.get('name'),
                contentType: files[i].info.get('contentType'),
                height: files[i].info.get('height')??0,
                width: files[i].info.get('width')??0,
                size: fileSize
            },
            imageType: files[i].imageType,
            createdDate: files[i].createdDate,
            url: itemToPush
        });
    }
    return returnItems;
}

async function getSizeOfFile(fileName) {
    try {
        if (!fileName) return 0;
        if (isLocalStorageMode()) {
            const normalized = String(fileName).replace(/^\/+/, '').replace(/^uploads\//, '');
            const targetPath = path.join(getLocalUploadsDir(), normalized);
            if (fs.existsSync(targetPath)) {
                return fs.statSync(targetPath).size.toFixed(1);
            }
            return 0;
        }
        const s3 = new AWS.S3({
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION
        });

        const headResponse = await s3.headObject({ Bucket: process.env.AWS_BUCKET_NAME, Key: fileName }).promise();
        if (headResponse) {
            return headResponse.ContentLength ? headResponse.ContentLength.toFixed(1) : 0;
        }
        else {
            return 0;
        }
    } catch (exception) {
        console.error(exception)
        return 0;
    }
}

async function deleteFile(fileName) {
    try {
        if (!fileName) return false;
        if (isLocalStorageMode()) {
            const normalized = String(fileName).replace(/^\/+/, '').replace(/^uploads\//, '');
            const targetPath = path.join(getLocalUploadsDir(), normalized);
            if (fs.existsSync(targetPath)) {
                fs.unlinkSync(targetPath);
            }
            return true;
        }
        const s3 = new AWS.S3({
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION
        });

        const deleteResponse = await s3.deleteObject({ Bucket: process.env.AWS_BUCKET_NAME, Key: fileName }).promise();
        if (deleteResponse) {
            return true;
        }
        return false;
    } catch (exception) {
        console.error(exception)
        return false;
    }
}

async function totalFileSizeByUser(userId, imageType) {
    try {
        let totalSize = 0;
        if (!userId) { return pretty(totalSize); }

        let query = { userId: userId, deletedDate : null };
        if (imageType) {
            query = { userId: userId, imageType: imageType, deletedDate : null };
        }
        const files = await File.find(query).exec();
        for (let i = 0; i < files.length; i++) {
            totalSize = totalSize + parseFloat(files[i].info?.get('size') ? files[i].info?.get('size') : '0');
        }
        return pretty(totalSize);
    } catch (exception) {
        console.error(exception)
        return pretty(totalSize);
    }
}

/**
 * This function will return all files and related information by reference id and image type
 * @param referenceId
 * @param imageType
 * @param limit
 * @returns {Promise<*[]>}
 */
async function getAllFilesByReference(referenceId, imageType, limit = 999) {
    let returnItems = [];
    if (!referenceId || !imageType) {
        return returnItems;
    }
    let query = { referenceId: referenceId, deletedDate : null };
    if (Array.isArray(imageType)) {
        query.imageType = { '$in': imageType };
    } else {
        query.imageType = { '$eq': imageType };
    }

    const files = await File.find(query).limit(limit).exec();
    for (let i = 0; i < files.length; i++) {
        let itemToPush = await getSignedGetUrl(`${files[i].info?.get('name')}`, files[i].id);
        let fileSize = files[i].info.get('size') ? files[i].info.get('size') : undefined;
        if (!fileSize) {
            fileSize = await getSizeOfFile(files[i].info.get('name'));
            await File.findOneAndUpdate({ _id: files[i]._id, deletedDate : null }, { $set: { 'info.size': fileSize } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        }
        returnItems.push({
            id: files[i].id,
            userId: files[i].userId,
            referenceId: files[i].referenceId,
            description: files[i].description,
            info: {
                name: files[i].info.get('name'),
                contentType: files[i].info.get('contentType'),
                height: files[i].info.get('height')??0,
                width: files[i].info.get('width')??0,
                size: fileSize
            },
            imageType: files[i].imageType,
            createdDate: files[i].createdDate,
            url: itemToPush
        });
    }
    return returnItems;
}

/**
 * This function will return file size limit of a user
 * @param userId
 * @returns {Promise<number>}
 */
async function getUserFileLimit(userId) {
    const userData = await User.findOne({ id: userId }).select('fileLimit');
    const userFileLimit = userData.fileLimit??'Package1';
    let fileLimit = 0;

    switch (userFileLimit){
        case 'Package1':
            fileLimit = 1000;
            break;
        case 'Package2':
            fileLimit = 300;
            break;
        default:
            fileLimit = 1000;
    }

    return fileLimit;
}

async function getFileSizeOfUserByType(userId, imageType) {

    let returnItems = [];
    let totalFileSize = 0;
    let totalFileSizeInMb = 0;
    if (!userId) {
        return returnItems;
    }
    const query = { userId: userId, deletedDate : null, imageType : { '$in': imageType } };

    const files = await File.find(query).exec();
    if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
            let fileSize = files[i].info.get('size') ? files[i].info.get('size') : undefined;
            if (!fileSize) {
                fileSize = await getSizeOfFile(files[i].info.get('name'));
                await File.findOneAndUpdate({
                    _id: files[i]._id,
                    deletedDate: null
                }, { $set: {'info.size': fileSize} }, { new: true, upsert: false, useFindAndModify: false }).exec();
            }
            totalFileSize = parseFloat(fileSize) + parseFloat(totalFileSize);
        }
        totalFileSizeInMb = totalFileSize / (1024 ** 2);
    }

    return totalFileSizeInMb;
}


module.exports.getFileUrl = getFileUrl;
module.exports.getSignedPutUrl = getSignedPutUrl;
module.exports.getSignedGetUrl = getSignedGetUrl;
module.exports.getAllFilesOfUser = getAllFilesOfUser;
module.exports.getAllFilesByReference = getAllFilesByReference;
module.exports.getSizeOfFile = getSizeOfFile;
module.exports.totalFileSizeByUser = totalFileSizeByUser;
module.exports.deleteFile = deleteFile;
module.exports.getUserFileLimit = getUserFileLimit;
module.exports.getFileSizeOfUserByType = getFileSizeOfUserByType;
module.exports.getFileUrlById = getFileUrlById;