
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Student = require("../../models/Student");
const DivisionSubjectTeacherLink = require("../../models/DivisionSubjectTeacherLink");
const Subject = require("../../models/Subject");
const {getFileUrl, getSignedGetUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const Attendance = require("../../models/Attendance");
const File = require("../../models/File");
const Division = require("../../models/Division");
const {getLatestAcademicYear} = require("../library/base");
const logger = new Logger(process.env.LOG_LEVEL);

exports.assignedClasses = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const loginId = req.user.id;
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicYearId = academicData.id;

        const query = { deletedDate : null, academicId : academicYearId, teacherId : loginId, orgId : orgId };
        const teacherClassList = await DivisionSubjectTeacherLink.find(query)
            .select('id divisionId')
            .populate('class', 'id name')
            .populate('division', 'id name')
            .exec();

        let result = [];

// To ensure unique divisionId
        const uniqueDivisionIds = new Set();

        if (teacherClassList.length) {
            for (let i = 0; i < teacherClassList.length; i++) {
                const classData = teacherClassList[i].class;
                const divisionData = teacherClassList[i].division;

                if (classData && divisionData) {
                    const divisionId = divisionData.get('id');

                    if (!uniqueDivisionIds.has(divisionId)) {
                        uniqueDivisionIds.add(divisionId);

                        result.push({
                            ci: classData.get('id'),
                            cn: classData.get('name'),
                            di: divisionId,
                            dn: divisionData.get('name'),
                        });
                    }
                }
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.assets = async (req, res) => {
    try {

        const loginId = req.user.id;

        const query = { deletedDate : null, userId : loginId, imageType :  ['STUDY_MATERIAL_DOC']};
        const result = await File.find(query).select('id referenceId name info.contentType info.name').sort( {' createdDate' : -1});
        let resArr = [];
        for (let i = 0; i < result.length; i++) {
            resArr.push({
                fn: result[i].info.get('name'),
                fu: await getSignedGetUrl(`${result[i].info?.get('name')}`, result[i].id),
                ft: result[i].info.get('contentType')
            })
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resArr));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.studentList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { isActive : true, deletedDate : null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.name = new RegExp(searchString, 'i');
        }
        const divisionIds = req.query.di;
        query.divisionId = { '$in' : [divisionIds] };

        const order = { 'createdDate' : 1 };
        const list = await Student.find(query).select('id firstName middleName lastName rollNo uniqueId regNo').
            populate('parent', 'firstName lastName phoneNumber').
            limit(limit).skip(skip).sort(order).exec();
        const totalItems = await Student.countDocuments(query);

        let result = [];
        for (let i = 0; i < list.length; i++) {
            const gn = [list[i].parent.get('firstName'), list[i].parent.get('lastName')].filter(Boolean).join(' ');
            const mobile = list[i].parent.get('phoneNumber');
            const name = [list[i].firstName, list[i].middleName, list[i].lastName].filter(Boolean).join(' ');
            const pi = await getFileUrl(list[i].id, 'STUDENT_IMAGE')??null;

            result.push({
                si: list[i].id,
                pi: pi,
                n: name,
                rn: list[i].rollNo,
                ui: list[i].uniqueId,
                an: list[i].regNo,
                gn: gn,
                gm: mobile
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.getSubjects = async (req, res) => {
    try {
        const query = { deletedDate: null, divisionId: req.query.di, subjectId: { '$ne': null } };

        const list = await DivisionSubjectTeacherLink.find(query).select('id subjectId').exec();
        const subjectIds = list.flatMap(item => item.subjectId.split(','));
        const subjects = await Subject.find({ id: { '$in': subjectIds } }).select('id name');

        // Prepare the result array
        const result = subjects.map(sub => ({
            i: sub.id,
            n: sub.name
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
    } catch (exception) {
        // Log the error and return an error response
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.attendanceReport = async (req, res) => {
    try {
        const { l, pn, s, di: divisionId, d: date } = req.query;
        const { orgId } = req.user;

        // Set limit and skip for pagination
        const limit = parseInt(l) > 0 ? parseInt(l) : 0;
        const skip = parseInt(pn) > 0 ? parseInt(pn) * limit : 0;

        // Search query setup
        const searchString = s?.trim() ?? '';
        const query = {
            orgId,
            divisionId,
            $and: [
                { 'dateVal': { '$gte': date } },
                { 'dateVal': { '$lte': getLastDayOfMonth(date) } }
            ]
        };

        if (searchString) {
            query.name = new RegExp(searchString, 'i');
        }

        // Fetch division data, attendance list, and total items in parallel
        const [divisionData, list] = await Promise.all([
            Division.findOne({ id: divisionId, deletedDate: null })
                .select('name studentCount')
                .populate('class', 'name'),
            Attendance.find(query)
                .limit(limit)
                .skip(skip)
                .sort({ dateVal: 1 })
                .select('dateVal item')
        ]);

        // Transform the list into the desired format
        const resultArr = list.map(({ dateVal: date, item }) => ({
            d: date,
            da: item.map(({ id, n, ip, il, r }) => ({ id, n, ip, il, r }))
        }));

        const mainData = {
            c: divisionData.class.get('name'),
            d: divisionData.name,
            sc: divisionData.studentCount ?? 0,
            r: resultArr
        };

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(mainData));
    } catch (exception) {
        // Log the exception and return an error response
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
};

function getLastDayOfMonth(dateString) {
    const firstDayOfMonth = new Date(dateString);
    const year = firstDayOfMonth.getFullYear();
    const month = firstDayOfMonth.getMonth();

    // Create a new date object for the first day of the next month
    const firstDayOfNextMonth = new Date(year, month + 1, 1);

    // Subtract one day from the first day of the next month to get the last day of the current month
    const lastDayOfMonth = new Date(firstDayOfNextMonth - 1);

    // Format the date as YYYY-MM-DD
    const yearLast = lastDayOfMonth.getFullYear();
    const monthLast = String(lastDayOfMonth.getMonth() + 1).padStart(2, '0');
    const dateLast = String(lastDayOfMonth.getDate()).padStart(2, '0');

    return `${yearLast}-${monthLast}-${dateLast}`;
}

exports.markAttendance = async (req, res) => {
    try {

        const classId = req.body.ci;
        const divisionId = req.body.di;
        const data = req.body.data;

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Attendance marked successfully",
            i: '234567-654321-65432'
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewNotice", exception.message));
    }

}
