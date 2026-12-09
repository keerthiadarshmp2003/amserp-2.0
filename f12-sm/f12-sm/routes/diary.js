const express = require('express');

const { getLatestCount, addNotice, getList, view, deleteNotice } = require('../cms/controller/notice');
const { addHomework, homeworks, viewHomework, deleteHomework } = require('../cms/controller/homework');
const { addClasswork,  classWorks, viewClassWork, deleteClasswork } = require('../cms/controller/classWork');
const { addStudyMaterial, studyMaterials, viewStudyMaterial, shareToDivisions, removeToDivisions, deleteStudyMaterial } = require('../cms/controller/studyMaterial');
const { addAlbum, albums, viewAlbum, shareAlbumToDivisions, removeAlbumToDivisions, likeAlbum, deleteAlbum } = require('../cms/controller/album');
const { verifyAuthToken, verifyPermission, verifyOrganizationRole } = require('../modules/f12-node-user-app/utils/token-util');
const router = express.Router();

/*
router.use((req, res, next) => verifyAuthToken(req, res, next));
router.use((req, res, next) => verifyPermission(req, res, next));
*/

/**
 * Get signed url based on filename
 */
router.get('/latest', [verifyAuthToken, verifyOrganizationRole], getLatestCount);

/**
 * Get signed url based on filename
 */
router.post('/notice', [verifyAuthToken, verifyOrganizationRole], addNotice);

/**
 * Get signed url based on filename
 */
router.get('/notice', [verifyAuthToken, verifyOrganizationRole], getList);

/**
 * Get signed url based on filename
 */
router.get('/notice/:id', [verifyAuthToken, verifyOrganizationRole], view);

/**
 * Get signed url based on filename
 */
router.delete('/notice/:id', [verifyAuthToken, verifyOrganizationRole], deleteNotice);

/**
 * Get signed url based on filename
 */
router.post('/homework', [verifyAuthToken, verifyOrganizationRole], addHomework);

/**
 * Get signed url based on filename
 */
router.get('/homework', [verifyAuthToken, verifyOrganizationRole], homeworks);

/**
 * Get signed url based on filename
 */
router.get('/homework/:id', [verifyAuthToken, verifyOrganizationRole], viewHomework);

/**
 * Get signed url based on filename
 */
router.delete('/homework/:id', [verifyAuthToken, verifyOrganizationRole], deleteHomework);

/**
 * Get signed url based on filename
 */
router.post('/class-work', [verifyAuthToken, verifyOrganizationRole], addClasswork);

/**
 * Get signed url based on filename
 */
router.get('/class-work', [verifyAuthToken, verifyOrganizationRole], classWorks);

/**
 * Get signed url based on filename
 */
router.get('/class-work/:id', [verifyAuthToken, verifyOrganizationRole], viewClassWork);

/**
 * Get signed url based on filename
 */
router.delete('/class-work/:id', [verifyAuthToken, verifyOrganizationRole], deleteClasswork);

/**
 * Get signed url based on filename
 */
router.post('/study-material', [verifyAuthToken, verifyOrganizationRole], addStudyMaterial);

/**
 * Get signed url based on filename
 */
router.get('/study-material', [verifyAuthToken, verifyOrganizationRole], studyMaterials);

/**
 * Get signed url based on filename
 */
router.get('/study-material/:id', [verifyAuthToken, verifyOrganizationRole], viewStudyMaterial);

/**
 * Get signed url based on filename
 */
router.delete('/study-material/:id', [verifyAuthToken, verifyOrganizationRole], deleteStudyMaterial);

/**
 * Get signed url based on filename
 */
router.patch('/study-material/share/:id', [verifyAuthToken, verifyOrganizationRole], shareToDivisions);

/**
 * Get signed url based on filename
 */
router.patch('/study-material/remove/:id', [verifyAuthToken, verifyOrganizationRole], removeToDivisions);


/**
 * Get signed url based on filename
 */
router.post('/album', [verifyAuthToken, verifyOrganizationRole], addAlbum);

/**
 * Get signed url based on filename
 */
router.get('/album', [verifyAuthToken, verifyOrganizationRole], albums);

/**
 * Get signed url based on filename
 */
router.get('/album/:id', [verifyAuthToken, verifyOrganizationRole], viewAlbum);

/**
 * Get signed url based on filename
 */
router.delete('/album/:id', [verifyAuthToken, verifyOrganizationRole], deleteAlbum);

/**
 * Get signed url based on filename
 */
router.patch('/album/share/:id', [verifyAuthToken, verifyOrganizationRole], shareAlbumToDivisions);

/**
 * Get signed url based on filename
 */
router.patch('/album/like/:id', [verifyAuthToken, verifyOrganizationRole], likeAlbum);

/**
 * Get signed url based on filename
 */
router.patch('/album/remove/:id', [verifyAuthToken, verifyOrganizationRole], removeAlbumToDivisions);

module.exports = router;