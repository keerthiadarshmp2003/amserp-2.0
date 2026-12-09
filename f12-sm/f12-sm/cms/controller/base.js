
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const logger = new Logger(process.env.LOG_LEVEL);
const User = require("../../modules/f12-node-user-app/models/User");
const Student = require("../../models/Student");
const StudentBirthdayLink = require("../../models/StudentBirthdayLink");
const StudentClassLink = require("../../models/StudentClassLink");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const {getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const File = require("../../models/File");
const Academics = require("../../models/Academics");

exports.dashboard = async (req, res) => {

    try {

        //Get Advertisement list
        const adverts = {
            'POPUP' : [
                {
                    't' : '1',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                },
                {
                    't' : '2',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                }
            ],
            'POSITION1' : [
                 {
                     't' : '1',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 },
                 {
                     't' : '2',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 },
                 {
                     't' : '3',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 }
            ],
            'POSITION2' : [
                 {
                     't' : '1',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : '',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 },
                 {
                     't' : '2',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : '',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 }
            ],
            'POSITION3' : [
                 {
                     't' : '1',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : '',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 },
                 {
                     't' : '2',
                     'sd' : '2023-09-29',
                     'ed' : '2023-11-29',
                     'u' : '',
                     'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                 }
            ],
            'POSITION4' : [
                {
                    't' : '1',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                },
                {
                    't' : '2',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                }
            ],
            'POSITION5' : [
                {
                    't' : '1',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                },
                {
                    't' : '2',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                }
            ],
            'POSITION6' : [
                {
                    't' : '1',
                    'sd' : '2023-09-11',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                },
                {
                    't' : '2',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                }
            ],
            'POSITION7' : [
                {
                    't' : '1',
                    'sd' : '2023-09-14',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                },
                {
                    't' : '2',
                    'sd' : '2023-09-29',
                    'ed' : '2023-11-29',
                    'u' : '',
                    'ai':'https://xpress-school.s3.us-east-1.amazonaws.com/ORGANIZATION_IMAGE/2024-06-19T11_31_16.786Z.jpg'
                }
            ]
        }
        const result = {
            a: adverts,
            o: 'Org name',
            oi: '2345678-87654-876543',
            i: '9876e-876543-87654323456-7654',
            oim: null,
            pi: null,
            n: 'Veena',
            pn: '+912332332222',
            r: 'TEACHER'
        };
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        /*
        const userData = await User.findOne({ id: req.user.id }).select('id profile phoneNumber');
        const orgData = await Organization.findOne({ id: req.user.orgId }).select('id name module');
        const orgMemberData = await OrganizationMemberLink.findOne({ orgId : req.user.orgId, user : userData._id, deletedDate : null }).select('designation membershipNumber additionalMembership role');

        const orgImageUrl = await getFileUrl(req.user.orgId, 'ORGANIZATION_IMAGE');
        const profileImageUrl = await getFileUrl(req.user.id, 'PROFILE_IMAGE');
        let name = userData.profile?.get('firstName');
        const lastName = userData.profile?.get('lastName');
        if (lastName) {
            name = name+' '+lastName;
        }

        //Get Advertisement list
        const adverts = {
            'POPUP' : [
                /!*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*!/
            ],
            'POSITION1' : [
                /!* {
                     'title' : '1',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '2',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '3',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : 'https://www.google.com/search?client=firefox-b-d&q=lorem+ipsum',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 }*!/
            ],
            'POSITION2' : [
                /!* {
                     'title' : '1',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : '',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '2',
                     'startDate' : '2023-09-29',
                     'endDate' : '2023-11-29',
                     'url' : '',
                     'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 }*!/
            ],
            'POSITION3' : [
                /!* {
                     'title' : '1',
                     'startdate' : '2023-09-29',
                     'enddate' : '2023-11-29',
                     'url' : '',
                     'advertimgurl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 },
                 {
                     'title' : '2',
                     'startdate' : '2023-09-29',
                     'enddate' : '2023-11-29',
                     'url' : '',
                     'advertimgurl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                 }*!/
            ],
            'POSITION4' : [
                /!*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/Free%20Vector%20_%20Modern%20style%20big%20sale%20banner%20template.jpeg'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*!/
            ],
            'POSITION5' : [
                /!*{
                    'title' : '1',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*!/
            ],
            'POSITION6' : [
                /!*{
                    'title' : '1',
                    'startDate' : '2023-09-11',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*!/
            ],
            'POSITION7' : [
                /!*{
                    'title' : '1',
                    'startDate' : '2023-09-14',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                },
                {
                    'title' : '2',
                    'startDate' : '2023-09-29',
                    'endDate' : '2023-11-29',
                    'url' : '',
                    'advertImgUrl':'https://bucket-f12pc.s3.ap-south-1.amazonaws.com/test_two/zzz.png'
                }*!/
            ]
        }
        const result = {
            advertisements: await getItem('advert')??adverts,
            orgName: orgData.name,
            orgId: orgData.id,
            id: userData.id,
            orgImageUrl: orgImageUrl,
            profileImageUrl: profileImageUrl,
            name: name,
            phoneNumber: userData.phoneNumber,
            role: orgMemberData?.role??null
        };
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));*/

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("DataNotRetrieved", exception.message));
    }
}

exports.childrenDashboard = async (req, res) => {
    try {

        const parentId = req.user.id;
        const studentList = await Student.find( { isActive : true, parentId : parentId, deletedDate : null, orgId : req.user.orgId }).
            select('id firstName middleName lastName rollNo dob regNo').
        populate('class', 'id name').
        populate('division', 'id name').
        exec();
        const resultArr = await Promise.all(studentList.map(async (student) => {
            const {
                id,
                firstName,
                middleName,
                lastName,
                rollNo,
                dob,
                regNo,
                class: studentClass,
                division,
            } = student;

            const name = [firstName, middleName, lastName].filter(Boolean).join(' ');
            const pi = await getFileUrl(id, 'STUDENT_IMAGE') ?? null;

            return {
                i: id,
                cn: name,
                pi: pi,
                r: rollNo,
                dob: dob,
                ci: studentClass.get('id'),
                c: studentClass.get('name'),
                di: division?.get('id'),
                d: division?.get('name'),
                rn: regNo
            };
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resultArr));
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.children = async (req, res) => {
    try {

        const parentId = req.query.pi;
        const result = [
            {
                "isStatic": true,
                "i": "234567-654321-5432",
                "pi": null,
                "n": "Mila",
                "si": "2345-6543-65432-65432",
                "rn": 12,
                "ci": "234567-654321-5432",
                "c": "1",
                "d": "B",
                "di": "234567-654321-5432-7654",
                "dob": "2019-08-09"
            }, {
                "isStatic": true,
                "i": "234567-654321-5432",
                "pi": null,
                "n": "Emma",
                "si": "2345-6543-65432-65432",
                "rn": 5,
                "ci": "234567-654321-5432",
                "c": "1",
                "d": "A",
                "di": "234567-654321-5432-7654",
                "dob": "2019-08-09"
            }
        ]
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

const buildQuery = (req, { isTeacher, status, divisionIds }) => {
    let query = { isActive : true, orgId: req.user.orgId, deletedDate: null, dob: { '$ne': null } };
    if (isTeacher) {
        query.divisionId = { '$in': divisionIds.split(',') };
    } else {
        query.divisionId = { '$in': [divisionIds] };
    }
    if (status) {
        const currentDate = new Date();
        const formattedDate = currentDate.toISOString().substr(5, 5);
        switch (status) {
            case 'TODAY':
                query.dobDate = formattedDate;
                break;
            case 'UPCOMING':
                query.dobDate = { '$gt': formattedDate };
                break;
            case 'COMPLETED':
                query.dobDate = { '$lt': formattedDate };
                break;
        }
    }
    return query;
};

const getStudentDetails = async (student, req) => {
    const profileImageUrl = await getFileUrl(student.id, 'STUDENT_IMAGE');
    const posterImage = await getFileUrl(student.id, 'BIRTHDAY_POSTER');
    const birthdayItem = await StudentBirthdayLink.findOne({
        orgId: req.user.orgId, studentId: student.id, deletedDate: null,
        academicYearId: student.academicYearId
    }).select('id like gift');

    const isLiked = birthdayItem?.like?.some(element => element.createdBy === req.user.id) ?? false;
    const isGifted = birthdayItem?.gift?.some(element => element.createdBy === req.user.id) ?? false;

    const name = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ');

    return {
        i: student.id,
        pr: profileImageUrl,
        po: posterImage,
        n: name,
        ci: student.classId,
        c: student.class.get('name'),
        di: student.divisionId,
        d: student.division?.get('name'),
        il: isLiked,
        ig: isGifted
    };
};

exports.birthdays = async (req, res) => {
    try {

        const limit = parseInt(req.query.limit) > 0 ? parseInt(req.query.limit) : 0;
        const pageNumber = parseInt(req.query.pageNumber) > 0 ? parseInt(req.query.pageNumber) : 0;
        const skip = pageNumber * limit;
        const isTeacher = req.query.it ?? 0;
        const status = req.query.s;
        let divisionIds = '';
        if (isTeacher) {
            divisionIds = req.query.di;
        } else {
            const { orgId, id: parentId } = req.user;
            // Fetch latest academic data
            const academicData = await Academics.findOne({ deletedDate: null, orgId, isActive : true }).select('id').sort({ createdDate: -1 }).lean();

            // Fetch students
            const studentList = await Student.find({
                isActive : true, academicYearId : academicData.id, deletedDate: null, orgId, parentId }).select('id').lean();
            const studentIds = studentList.map(item => item.id);

            // Get my child's divisions
            const studentClassLinks = await StudentClassLink.find({
                academicId: academicData.id,
                orgId,
                studentId: { $in: studentIds },
                deletedDate: null
            }).select('divisionId').lean();

            const uniqueDivisionIds = [...new Set(studentClassLinks.map(item => item.divisionId))];
            divisionIds = uniqueDivisionIds.join(',');
        }

        const query = buildQuery(req, { isTeacher, status, divisionIds });
        const [students, totalItems] = await Promise.all([
            Student.find(query)
                .select('id academicYearId firstName middleName lastName dob classId divisionId')
                .populate('class', 'name')
                .populate('division', 'name')
                .sort({ dob: 1 })
                .limit(limit)
                .skip(skip)
                .exec(),
            Student.countDocuments(query).exec()
        ]);

        const result = await Promise.all(students.map(student => getStudentDetails(student, req)));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {totalItems}));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResponse("LoginUnsuccessful", exception.message));
    }
};

exports.likeBirthday = async (req, res) => {
    try {
        const { si: studentId } = req.body;
        const { orgId, id: userId } = req.user;

        const studentData = await Student.findOne({ id: studentId, deletedDate: null })
            .select('_id academicYearId')
            .lean();
        if (!studentData) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp('StudentNotFound', 'Student not found'));
        }

        const studentLinkData = await StudentClassLink.findOne({
            studentId,
            deletedDate: null,
            academicId: studentData.academicYearId
        }).select('id likeCount')
            .lean();

        if (!studentLinkData) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp('StudentClassLinkNotFound', 'Student class link not found'));
        }

        const birthdayItem = await StudentBirthdayLink.findOne({
            orgId,
            studentId,
            deletedDate: null,
            academicYearId: studentData.academicYearId
        }).select('id like')
            .lean();

        let likeCount = studentLinkData.likeCount;
        const updateLikeArray = async (likeArr) => {
            await StudentClassLink.findOneAndUpdate(
                { id: studentLinkData.id, deletedDate: null },
                { $set: { likeCount } },
                { new: true, useFindAndModify: false }
            );

            await StudentBirthdayLink.findOneAndUpdate(
                { id: birthdayItem.id },
                { $set: { like: likeArr } },
                { new: true, useFindAndModify: false }
            );
        };

        if (birthdayItem) {
            let likeArr = birthdayItem.like;
            const index = likeArr.findIndex(i => i.createdBy === userId);
            if (index >= 0) {
                likeArr.splice(index, 1);
                likeCount--;
            } else {
                likeArr.push({ id: getUuid(), createdBy: userId });
                likeCount++;
            }
            await updateLikeArray(likeArr);
        } else {
            const likeArr = [{ id: getUuid(), createdBy: userId }];
            const newBirthdayItem = new StudentBirthdayLink({
                id: getUuid(),
                orgId,
                academicYearId: studentData.academicYearId,
                studentId,
                student: studentData._id,
                like: likeArr,
                deletedDate: null,
                createdBy: userId,
                createdDate: new Date()
            });
            await newBirthdayItem.save();

            likeCount++;
            await StudentClassLink.findOneAndUpdate(
                { id: studentLinkData.id, deletedDate: null },
                { $set: { likeCount } },
                { new: true, useFindAndModify: false }
            );
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({ m: "Liked successfully" }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
};

exports.sendGift = async (req, res) => {
    try {

        const studentId = req.body.si;
        const orgId = req.user.orgId;
        const studentData = await Student.findOne({ id : studentId, deletedDate : null }).select('_id academicYearId');
        const studentLinkData = await StudentClassLink.findOne(
            { studentId : studentId, deletedDate : null, academicId : studentData.academicYearId })
            .select('id giftCount');
        const giftCount = studentLinkData.giftCount;
        const birthdayItem = await StudentBirthdayLink.findOne({
            orgId : orgId, studentId : studentId, deletedDate : null, academicYearId : studentData.academicYearId
        }).select('id gift');

        if (birthdayItem) {
            let giftArr = birthdayItem.gift;
            const index = giftArr.findIndex(i => i.createdBy === req.user.id);
            if (index >= 0) {
                giftArr.splice(index, 1);
                await StudentClassLink.findOneAndUpdate({ id : studentLinkData.id, deletedDate : null },
                    { $set: { giftCount : giftCount-1 } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            } else {
                giftArr.push({
                    id : getUuid(),
                    createdBy: req.user.id
                });
                await StudentClassLink.findOneAndUpdate({ id : studentLinkData.id, deletedDate : null },
                    { $set: { giftCount : giftCount+1 } },
                    { new: true, upsert: false, useFindAndModify: false }).exec();
            }
            await StudentBirthdayLink.findOneAndUpdate({ id: birthdayItem.id }, { $set: {gift: giftArr} }, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        } else {
            const itemVal = {
                id : getUuid(),
                createdBy: req.user.id
            }
            const item = new StudentBirthdayLink({
                id: getUuid(),
                orgId: req.user.orgId,
                academicYearId: studentData.academicYearId,
                studentId: studentId,
                student: studentData._id,
                gift: itemVal,
                deletedDate: null,
                createdBy: req.user.id,
                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
            });
            item.save();
            await StudentClassLink.findOneAndUpdate({ id : studentLinkData.id, deletedDate : null },
                { $set: { giftCount : giftCount+1 } }, { new: true, upsert: false, useFindAndModify: false }).exec();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Gift sent successfully"
        }));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.notifications = async (req, res) => {
    try {

        const result = [
            {
                isStatic: true,
                i: '234567-654321-5432',
                "m": "English chapter 3 study materials have bee uploaded.",
                "t": "material",
                "d": "2024-05-22T09:16:01.788+00:00"
            },
            {
                isStatic: true,
                i: '234567-654321-5432',
                "m": "Arts day festival images have been added to school gallery",
                "t": "gallery",
                "d": "2024-05-22T09:16:01.788+00:00"
            }
        ]
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.getNotification = async (req, res) => {
    try {

        const userId = req.user.id;
        const user = await User.findOne({ id: userId }).exec();
        let result = {};
        if (user) {
            const appInstaData = await AppInstallation.findOne({
                user: user._id,
                fcmToken: req.query.fcmToken,
                deletedDate: null
            });
            if (appInstaData) {
                result = {
                    post: appInstaData.post,
                    chat: appInstaData.chat,
                    connection: appInstaData.connection,
                    journal: appInstaData.journal
                }
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.sendChatNotification = async (req, res) => {
    try {

        const userId = req.body.userId;
        const reference = req.body.reference;
        const referenceId = req.body.referenceId;
        const message = req.body.message;
        const title = req.body.title;
        const loggedId = req.user.id;
        const loggedUser = await User.findOne({ id: loggedId }).exec();
        const user = await User.findOne({ id: userId }).exec();

        if (loggedId !== userId) {
            const fcmToken = await getFcmToken([user._id], 'chat');
            if (fcmToken.length > 0) {
                const firstName = user.profile.get('firstName');
                const lastName = user.profile.get('lastName');
                let name = firstName;
                if (lastName) {
                    name = firstName + ' ' + lastName;
                }
                const data = {
                    'action_reference': reference,
                    'action_reference_id': referenceId,
                    'userName': name
                };

                const notification = {
                    'title': title,
                    'body': message
                };

                await sendByToken(fcmToken, data, notification);
                //await addToNotification(referenceId, reference, user.id, title, message, loggedId);
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    message: `Message sent successfully`
                }));
            } else {
                res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", "No token"));
            }
        } else {
            res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", "Can't send self notification"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("LoginUnsuccessful", exception.message));
    }
}

exports.runPushNotification = async () => {
    try {
        const journalUser = await JournalUser.find({ isStarted: true, deletedDate : null }).populate('journal');

        if (!journalUser || journalUser.length === 0) {
            logger.info("No items for to do");
            return createErrorResp("JournalUserNotRetrieved", "Started journals could not be fetched");
        }

        for (let i = 0; i < journalUser.length; i++) {
            await sendAnalysisNotification(journalUser[i]);
        }

    } catch (exception) {
        logger.error(exception);
        return createErrorResp("FailedToAddNewJournal", exception.message);
    }
}

async function addPushNotification(userId, refId, type, notification) {
    try {

        //add push notification
        const fcmToken = await getFcmToken(user._id, type);
        if (fcmToken.length > 0) {
            const data = {
                'action_reference': 'COMPETITION_NOTIFICATION',
                'action_reference_id': refId,
                'userName': 'My SportLink',
            };

            await sendByToken(fcmToken, data, notification);
            await addToNotification(refId, 'COMPETITION_NOTIFICATION', userId, notification.title, notification.body);
        }

    } catch (exception) {
        return null;
    }
}

async function sendAnalysisNotification(journalUser)
{
    //Competition - Anlayis
    const dt = new Date();
    let year = dt.getFullYear();
    let month = ("0" + (dt.getMonth() + 1)).slice(-2)
    let day = ("0" + dt.getDate()).slice(-2);
    const todayDate = year+'-'+month+'-'+day;
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(new Date().getDate() + 2);
    const preAnalysis = await Analysis.find( {
        isPreCompleted: false,
        journalUserId: journalUser.id,
        date : { '$gt': todayDate, '$lt' : dayAfterTomorrow },
        deletedDate : null
    });
    if (preAnalysis) {
        for (let j = 0; j < preAnalysis.length; j++) {
            const notificationDataCount = await Notification.countDocuments({
                referenceId: preAnalysis[j].id,
                deletedDate: null
            });
            if (!notificationDataCount) {
                const notification = {
                    'title': 'Pre Competition',
                    'body': 'Please update Pre match details'
                };
                await addPushNotification(preAnalysis[j].createdBy, preAnalysis[j].id, 'journal', notification);
            }
        }
    }

    const dayBeforeYesterday = new Date();
    dayBeforeYesterday.setDate(new Date().getDate() - 2);
    const postAnalysis = await Analysis.find( {
        isPostCompleted: false,
        journalUserId: journalUser.id,
        date : { '$gt': dayBeforeYesterday, '$lt' : todayDate },
        deletedDate : null
    });
    if (postAnalysis) {
        for (let j = 0; j < postAnalysis.length; j++) {
            const notificationDataCount = await Notification.countDocuments({
                referenceId: postAnalysis[j].id,
                deletedDate: null
            });
            if (!notificationDataCount) {
                const notification = {
                    'title': 'Post Competition',
                    'body': 'Please update Post match details'
                };
                await addPushNotification(postAnalysis[j].createdBy, postAnalysis[j].id, 'journal', notification);
            }
        }
    }
}
