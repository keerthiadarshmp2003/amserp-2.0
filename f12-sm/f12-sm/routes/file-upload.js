const express = require('express');
const { getFileUrlForUpload, getFileDetailsByFileName, uploadFileInParts, getFilesListByUser,
    getFilesInfoByUser, getFilesListByReference, deleteFileDetailsByFileName, likeFile, multiUploadFile } = require('../controllers');
const { verifyAuthToken, verifyPermission, verifyFileSize } = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));

/**
 * Get signed url for file upload
 */
router.post('/upload/url', getFileUrlForUpload);

/**
 * Get signed url based on filename
 */
router.get('/url', getFileDetailsByFileName);

/**
 * Get all files uploaded by one user
 */
router.get('/', getFilesListByUser);

/**
 * Get all files uploaded by one user
 */
router.get('/info', getFilesInfoByUser);

/**
 * Get all files uploaded by reference
 */
router.get('/reference', getFilesListByReference);

/**
 * Delete a file uploaded by user
 */
router.delete('/url', deleteFileDetailsByFileName);

/**
 * Upload large file in parts
 */
router.post('/upload', [verifyFileSize], uploadFileInParts);

/**
 * Upload large file in parts
 */
router.patch('/like/:id', likeFile);

/**
 * Upload large file in parts
 */
router.post('/multi/upload',  multiUploadFile);


module.exports = router;