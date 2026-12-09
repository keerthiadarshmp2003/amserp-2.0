const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Class = require('../../models/Class');
const Division = require('../../models/Division');
const Subject = require('../../models/Subject');
const DivisionSubjectTeacherLink = require('../../models/DivisionSubjectTeacherLink');
const StudentClassLink = require('../../models/StudentClassLink');
const User = require('../../modules/f12-node-user-app/models/User');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const Academics = require("../../models/Academics");
const {getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addBatch = async (req, res) => {
    try {
        const { ci: classId, ct: teacherId, n: name, mns: maxNumberStudents, sd: startDate, ed: endDate, ia: isActive } = req.body;
        const orgId = req.user.orgId;
        const userId = req.user.id;
        const currentDate = new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000));

        // Fetch class, teacher, and academic data in parallel
        const [classData, teacherData, academicData] = await Promise.all([
            Class.findOne({ id: classId }).select('_id'),
            User.findOne({ id: teacherId }).select('_id'),
            Academics.findOne({ deletedDate: null, orgId, isActive : true }).select('id').sort({ 'createdDate': -1 })
        ]);

        if (!classData || !teacherData || !academicData) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidClassTeacherOrAcademicData"));
        }

        const divisionReq = new Division({
            id: getUuid(),
            orgId,
            classId,
            class: classData._id,
            name,
            maxNumberStudents,
            startDate,
            endDate,
            teacher: teacherData._id,
            teacherId,
            isActive,
            deletedDate: null,
            createdBy: userId,
            createdDate: currentDate
        });

        const savedDiv = await divisionReq.save();

        const saveData = new DivisionSubjectTeacherLink({
            id: getUuid(),
            orgId,
            academicId: academicData.id,
            class: classData._id,
            classId,
            division: savedDiv._id,
            divisionId: savedDiv.id,
            teacher: teacherData._id,
            teacherId,
            isMain: true,
            isActive: true,
            deletedDate: null,
            createdBy: userId,
            createdDate: currentDate
        });

        await saveData.save();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Batch has been created successfully",
            i: savedDiv.id
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }
};

exports.batchList = async (req, res) => {
    try {
        const { ci: classId, l: limitParam, pn: pageNumber, s: searchStringParam } = req.query;

        if (!classId) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("ClassIdMissing"));
        }

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;
        const searchString = searchStringParam ? searchStringParam.trim() : '';

        const query = {
            classId,
            deletedDate: { '$eq': null },
            ...(searchString && { name: new RegExp(searchString, 'i') })
        };

        const fields = 'id name startDate endDate maxNumberStudents isActive';
        const order = { createdDate: 1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Division.find(query).select(fields).populate('teacher', 'firstName lastName').sort(order).limit(limit).skip(skip).exec(),
            Division.countDocuments(query).exec()
        ]);

        const result = list.map(({ id, name, startDate, endDate, maxNumberStudents, isActive, teacher }) => {
            let classTeacher = '';
            if (teacher) {
                classTeacher = `${teacher?.get('firstName')} ${teacher?.get('lastName') || ''}`.trim();
            }

            return {
                i: id,
                n: name,
                ct: classTeacher,
                sd: startDate,
                ed: endDate,
                mns: maxNumberStudents,
                ia: isActive
            };
        });


        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
};

exports.divisionsByTeacher = async (req, res) => {
    try {
        const {ci: classId, l: limitParam, pn: pageNumber, s: searchStringParam} = req.query;
        const teacherId = req.user.id;

// Parse and validate limit and skip values
        const limit = parseInt(limitParam, 10) > 0 ? parseInt(limitParam, 10) : 0;
        const skip = parseInt(pageNumber, 10) > 0 ? parseInt(pageNumber, 10) * limit : 0;

// Trim and validate search string
        const searchString = searchStringParam ? searchStringParam.trim() : '';

// Build the query object
        const query = {
            teacherId,
            deletedDate: null,
            ...(classId && {classId}),
            ...(searchString && {name: new RegExp(searchString, 'i')}),
        };

// Define the fields to be selected and the sorting order
        const fields = 'id isActive';
        const order = {createdDate: 1};

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        // Execute the query and count documents in parallel
        const [list, totalItems] = await Promise.all([
            DivisionSubjectTeacherLink.find(query)
                .select(fields)
                .populate('class')
                .populate('division')
                .sort(order)
                .limit(limit)
                .skip(skip)
                .exec(),
            DivisionSubjectTeacherLink.countDocuments(query).exec()
        ]);

        // Transform the results
        const result = list.map(item => ({
            i: item.division.get('id'),
            cn: item.class.get('name'),
            cid: item.division.get('teacher').get('id'),
            n: item.division.get('name'),
            sd: item.division.get('startDate'),
            ed: item.division.get('endDate'),
            mns: item.division.get('maxNumberStudents'),
            ia: item.division.get('isActive')
        }));

        // Send the response
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {totalItems}));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.batchEdit = async (req, res) => {
    try {
        const currentItem = await Division.findOne({ id: req.params.id, deletedDate: null }).select('id isActive teacherId')
            .populate('class', 'id name academicId').exec();

        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("DivisionNotRetrieved", "Division could not be fetched"));
        }

        const teacherData = await User.findOne({ id: req.body.ct }).select('_id id');
        const dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id,
            ...(req.body.n && { name: req.body.n }),
            ...(req.body.ct && { teacherId: req.body.ct, teacher : teacherData._id }),
            ...(req.body.mns && { maxNumberStudents: req.body.mns }),
            ...(req.body.sd && { startDate: req.body.sd }),
            ...(req.body.ed && { endDate: req.body.ed }),
            ...(req.body.ia !== undefined && req.body.ia !== currentItem.isActive && { isActive: req.body.ia })
        };

        const item = await Division.findOneAndUpdate({ id: currentItem.id }, { $set: dataToUpdate }, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            if (currentItem.teacherId !== req.body.ct) {
                //Remove from link when change class teacher
                await DivisionSubjectTeacherLink.findOneAndUpdate(
                    { teacherId: currentItem.teacherId, divisionId : item.id, deletedDate : null },
                    { $set: { isMain : false } },
                    { new: true, upsert: false, useFindAndModify: false }
                ).exec();

                const teacherSubLink = await DivisionSubjectTeacherLink.findOne({ divisionId : item.id,
                    deletedDate : null, teacherId : req.body.ct }).
                    select('id');
                if (teacherSubLink) {
                    //Update isMain true when assign new class teacher
                    await DivisionSubjectTeacherLink.findOneAndUpdate(
                        { id: teacherSubLink.id },
                        { $set: { isMain: true } },
                        { new: true, upsert: false, useFindAndModify: false }
                    ).exec();
                } else {
                    const saveData = new DivisionSubjectTeacherLink({
                        id: getUuid(),
                        orgId: req.user.orgId,
                        academicId: currentItem.academicId,
                        class: currentItem.class.get('_id'),
                        classId: currentItem.class.get('id'),
                        division: item._id,
                        divisionId: item.id,
                        teacher: teacherData._id,
                        teacherId: teacherData.id,
                        isMain: true,
                        isActive: true,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    });

                    await saveData.save();
                }
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("DivisionNotRetrieved", "Division could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("DivisionNotRetrieved", exception.message));
    }
};

exports.batchView = async (req, res) => {
    try {
        const fields = 'id name startDate endDate maxNumberStudents isActive';
        const item = await Division.findOne({ id: req.params.id, deletedDate: null }).
        select(fields).
        populate('teacher', 'id firstName lastName').
        populate('class', 'id name');
        if (item) {
            const teacher = `${item.teacher.get('firstName')} ${item.teacher.get('lastName') || ''}`.trim();
            const classTeacherId = item.teacher.get('id');
            const timetableUrl = await getFileUrl(item.id, 'TIMETABLE_DOC');
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                cn: item.class.get('name'),
                n: item.name,
                sd: item.startDate,
                ed: item.endDate,
                mns: item.maxNumberStudents,
                ct: teacher,
                cid: classTeacherId,
                tim: timetableUrl,
                ti: item.teacher.get('id'),
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.changeStatus = async (req, res) => {
    try {
        const updatedItem = await Division.findOneAndUpdate(
            { id: req.params.id },
            { $set: { isActive: req.body.ia } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({ m: "Batch status updated successfully" }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.deleteBatch = async (req, res) => {
    try {

        const divisionId = req.params.id;
        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        };

        //GET Student division link
        await StudentClassLink.updateMany(
            { divisionId, deletedDate: null },
            { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec();
        await DivisionSubjectTeacherLink.updateMany(
            { divisionId, deletedDate: null },
            { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec();

        const updatedItem = await Division.findOneAndUpdate(
            { id: divisionId },
            { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({ m: "Division status updated successfully" }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
};

exports.linkTeacher = async (req, res) => {
    try {
        const { ci: classId, ti: teacherIds } = req.body;
        const divisionId = req.params.id;
        const orgId = req.user.orgId;
        const userId = req.user.id;

        const [classData, divisionData, academicData] = await Promise.all([
            Class.findOne({ id: classId }).select('_id id'),
            Division.findOne({ id: divisionId }).select('_id id'),
            Academics.findOne({ isActive : true, deletedDate: null, orgId }).select('id').sort({ 'createdDate': -1 })
        ]);

        if (!classData || !divisionData || !academicData) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("InvalidClassDivisionOrAcademicData"));
        }

        const teacherIdArray = teacherIds.split(',');
        await Promise.all(teacherIdArray.map(async (teacherId) => {
            const teacherData = await User.findOne({ id: teacherId }).select('id _id');
            const teacherLink = await DivisionSubjectTeacherLink.findOne({ deletedDate : null, teacherId : teacherId, classId : classId, divisionId : divisionId, academicId : academicData.id }).select('id');
            if (!teacherLink) {
                const saveData = new DivisionSubjectTeacherLink({
                    id: getUuid(),
                    orgId,
                    academicId: academicData.id,
                    class: classData._id,
                    classId: classData.id,
                    division: divisionData._id,
                    divisionId: divisionData.id,
                    teacher: teacherData._id,
                    teacherId: teacherData.id,
                    deletedDate: null,
                    createdBy: userId,
                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                });
                await saveData.save();
            }
        }));

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({ m: "Subjects have been linked successfully" }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }
};

exports.linkedSubjectTeacher = async (req, res) => {
    try {
        const { id: divisionId } = req.params;
        const { orgId } = req.user;

        const [list, academicData] = await Promise.all([
            DivisionSubjectTeacherLink.find({ divisionId, deletedDate: null })
                .select('id subjectId isMain')
                .populate('teacher', 'id firstName lastName')
                .sort( { isMain: -1 }),
            Academics.findOne({ isActive : true, deletedDate: null, orgId })
                .select('id')
                .sort({ createdDate: -1 })
        ]);

        if (!academicData) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("AcademicDataNotFound"));
        }

        const { id: academicId } = academicData;
        const subjects = await Subject.find({ deletedDate: null, academicId, orgId })
            .select('id name')
            .lean();

        const subjectMap = subjects.reduce((map, { id, name }) => {
            map[id] = name;
            return map;
        }, {});

        const result = await Promise.all(list.map(async ({ id, teacher, isMain, subjectId }) => {
            const name = [teacher.firstName, teacher.lastName].filter(Boolean).join(' ');
            const subjectIds = subjectId ? subjectId.split(',') : [];
            const subjectNames = subjectIds.map(id => subjectMap[id] || 'Unknown');
            const mergedArray = subjectIds.map((id, index) => ({
                id: id,
                name: subjectNames[index]
            }));
            let subjectArr = [];
//@TODO
            if (subjectId) {
                const subjectList = await Subject.find({ id: { $in: subjectIds }, deletedDate: null }).select('id name').lean();
                subjectArr = subjectList.map(({ id, name }) => ({ id, name }));
            }

            return {
                i: id,
                ti: teacher.get('id'),
                n: name,
                im: isMain,
                s: subjectArr
            };
        }));

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToRetrieveLinkedSubjects", exception.message));
    }
}

exports.editLinkedSubjectTeacher = async (req, res) => {
    try {
        const linkId = req.params.id;
        const subjects = req.body.si;

        const linkedData = await DivisionSubjectTeacherLink.findOne({ id: linkId, deletedDate: null }).select('_id id subjectId');

        if (!linkedData) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("LinkDataNotFound"));
        }

        await DivisionSubjectTeacherLink.findOneAndUpdate(
            { id: linkedData.id },
            { $set: { subjectId: subjects } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({ m: "Subjects have been linked successfully" }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
};

exports.deleteLinkedSubjectTeacher = async (req, res) => {
    try {
        const linkId = req.params.id;
        const userId = req.user.id;

        await DivisionSubjectTeacherLink.findOneAndUpdate(
            { id: linkId },
            { $set: { deletedDate: new Date(), deletedBy: userId } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({ m: "Subjects have been deleted successfully" }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToDelete", exception.message));
    }
};
