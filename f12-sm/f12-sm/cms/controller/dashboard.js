
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const Academics = require("../../models/Academics");
const Student = require("../../models/Student");
const Notice = require("../../models/Notice");
const {getFileUrl, getAllFilesByReference, getSignedGetUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const Album = require("../../models/Album");
const File = require("../../models/File");
const Division = require("../../models/Division");
const Homework = require("../../models/Homework");
const Classwork = require("../../models/Classwork");
const Class = require("../../models/Class");
const StudentClassLink = require("../../models/StudentClassLink");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const StudentBirthdayLink = require("../../models/StudentBirthdayLink");
const Attendance = require("../../models/Attendance");
const User = require("../../modules/f12-node-user-app/models/User");
const DivisionSubjectTeacherLink = require("../../models/DivisionSubjectTeacherLink");
const logger = new Logger(process.env.LOG_LEVEL);

exports.cmsDashboard = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const studentCount = await Student.countDocuments({ orgId : orgId, deletedDate : null }).exec();
        const staffCount = await OrganizationMemberLink.countDocuments({ orgId : orgId, deletedDate : null }).exec();
        const classCount = await Class.countDocuments({ orgId : orgId, deletedDate : null }).exec();
        const batchCount = await Division.countDocuments({ orgId : orgId, deletedDate : null }).exec();
        const currentDate = new Date();
        const formattedDate = currentDate.toISOString().substr(5, 5);
        const bdayCount = await Student.countDocuments({ orgId: orgId, deletedDate : null, dobDate : formattedDate });

       /* let bdayArr = [];
        for (let i = 0; i < bdayList.length; i++) {
            const name = [bdayList[i].firstName, bdayList[i].middleName, bdayList[i].lastName].filter(Boolean).join(' ');
            const profileImage = await getFileUrl(bdayList[i].id, 'STUDENT_IMAGE') ?? null;
            bdayArr.push({
                n: name,
                si: profileImage
            })
        }*/

        const datesOfCurrentWeek = getDatesOfCurrentWeek();
        const attendances = await Attendance.find({ orgId : orgId, deletedDate : null, dateVal : { '$in' : datesOfCurrentWeek} }).select('dateVal item');
        let resArr = [];

        let attArr = [];
        for (let i = 0; i < attendances.length; i++) {
            const item = attendances[i].item;
            if (item) {
                let presentCount = 0;
                let absentCount = 0;
                for (let j = 0; j < item.length; j++) {
                    const isPresent = item[j].ip;
                    if (isPresent) {
                        presentCount = presentCount+1;
                    } else {
                        absentCount = absentCount+1;
                    }
                }
                attArr.push({
                    d: attendances[i]['dateVal'],
                    p: presentCount,
                    a: absentCount
                })
            }
        }
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('name id startDate endDate').sort({'createdDate' : -1});
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ay: {
                i: academicData?.id??null,
                n: academicData?.name??null,
                s: academicData?.startDate??null,
                e: academicData?.endDate??null,
            },
            ts: studentCount,
            te: staffCount,
            tc: classCount,
            tb: batchCount,
            attArr: attArr,
            resArr: resArr,
            bs: bdayCount
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.title));
    }
};

exports.cmsTeacherDashboard = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const userId = req.user.id;
        const divisions = await DivisionSubjectTeacherLink.find({ teacherId : userId })
            .select('id')
            .populate('class', 'id')
            .populate('division', 'id')
            .exec();
        const divisionIds = divisions.map(item => item.division.get('id'));

        const studentCount = await Student.countDocuments({ orgId : orgId, deletedDate : null, divisionId : {'$in' : divisionIds} }).exec();
        const hwCount = await Homework.countDocuments({ orgId : orgId, createdBy : userId, deletedDate : null }).exec();
        const cwCount = await Classwork.countDocuments({ orgId : orgId, createdBy : userId, deletedDate : null }).exec();

        const currentDate = new Date();
        const formattedDate = currentDate.toISOString().substr(5, 5);
        const bdayCount = await Student.countDocuments({ orgId: orgId, deletedDate : null, dobDate : formattedDate, divisionId : {'$in' : divisionIds}  });

        const datesOfCurrentWeek = getDatesOfCurrentWeek();
        const attendances = await Attendance.find({ orgId : orgId, deletedDate : null, divisionId : {'$in' : divisionIds}, dateVal : { '$in' : datesOfCurrentWeek} }).select('dateVal item');

        let attArr = [];
        for (let i = 0; i < attendances.length; i++) {
            const item = attendances[i].item;
            if (item) {
                let presentCount = 0;
                let absentCount = 0;
                for (let j = 0; j < item.length; j++) {
                    const isPresent = item[j].ip;
                    if (isPresent) {
                        presentCount = presentCount+1;
                    } else {
                        absentCount = absentCount+1;
                    }
                }
                attArr.push({
                    d: attendances[i]['dateVal'],
                    p: presentCount,
                    a: absentCount
                })
            }
        }
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('name id startDate endDate').sort({'createdDate' : -1});
        //GENERAL NOTICES
        const general = await Notice.find({ deletedDate : null, orgId : orgId, academicYearId : academicData.id, isPublic : true }).select('id message priority createdDate').sort({'createdDate' : -1}).limit(5);
        const generalCount = await Notice.countDocuments({ deletedDate : null, orgId : orgId, academicYearId : academicData.id, isPublic : true });
        let generalArr = [];
        for (let i = 0; i < general.length; i++) {
            generalArr.push({
                i: general[i].id,
                m: general[i].message,
                p: general[i].priority,
                cd: general[i].createdDate
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ay: {
                n: academicData?.name??null,
                s: academicData?.startDate??null,
                e: academicData?.endDate??null,
            },
            sc: studentCount,
            hwc: hwCount,
            cwc: cwCount,
            at: attArr,
            bs: bdayCount,
            gn: generalArr,
            gc: generalCount
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.title));
    }
};

exports.teacherLibrary = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const userId = req.user.id;

        const { l: limitParam, pn: pageNumber, s: searchStringParam, t: type } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('name id startDate endDate').sort({'createdDate' : -1});
        //FILES BY THE LOGIN USER
        let query = {
            deletedDate : null,
            userId : userId,
            ...(searchStringParam && { title: new RegExp(searchStringParam, 'i') }),
            ...(type && { imageType: type })
            //groupId : academicData.id
        }
        const files = await File.find(query).select('id createdDate imageType info').sort({'createdDate' : -1}).limit(limit).skip(skip).exec();
        const totalItems = await File.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < files.length; i++) {
            result.push({
                i: files[i].id,
                it: files[i].imageType,
                cd: files[i].createdDate,
                t: files[i].title??null,
                fn: files[i].info.get('name'),
                fu: await getSignedGetUrl(`${files[i].info?.get('name')}`, files[i].id)
            });
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.title));
    }
};

const getDatesOfCurrentWeek = () => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 (Sunday) to 6 (Saturday)
    let startOfWeek = new Date(now);

    // Adjust to the start of the week (assuming the week starts on Sunday)
    startOfWeek.setDate(now.getDate() - dayOfWeek);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const currentDay = new Date(startOfWeek);
        currentDay.setDate(startOfWeek.getDate() + i);
        weekDates.push(currentDay.toISOString().split('T')[0]); // Extract the date part
    }

    return weekDates;
};
