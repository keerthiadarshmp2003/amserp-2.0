
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Class = require('../../models/Class');
const Import = require('../../models/Import');
const Academics = require('../../models/Academics');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const User = require("../../modules/f12-node-user-app/models/User");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const Division = require("../../models/Division");
const Student = require("../../models/Student");
const StudentClassLink = require("../../models/StudentClassLink");
const { makeid } = require("../../modules/f12-node-organization-app/library/organization");
const {formatPhoneNumber} = require("../../modules/f12-node-user-app/utils/token-util");
const {getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const ClassWorkStudentLink = require("../../models/ClassWorkStudentLink");
const HomeworkStudentLink = require("../../models/HomeworkStudentLink");
const reader = require("xlsx");
const fs = require("fs");
const multer = require("multer");
const path = require("path");
const {getLatestAcademicYear} = require("../library/base");
const {importStudent} = require("../queue/studentImport");
const moment = require("moment-timezone");
const FeeWaiverCategory = require("../../models/FeeWaiverCategory");
const Religion = require("../../models/Religion");
const Caste = require("../../models/Caste");
const House = require("../../models/House");
const Category = require("../../models/Category");
const FeeCollection = require("../../models/FeeCollection");
const FeeWaiver = require("../../models/FeeWaiver");
const FeeCategory = require("../../models/FeeCategory");
const FeeDate = require("../../models/FeeDate");
const File = require("../../models/File");
const logger = new Logger(process.env.LOG_LEVEL);
const fileStorage = multer.diskStorage({
    filename(req, file, cb) {
        cb(null, `${new Date().toISOString().replace(/:/g, '_')}${path.extname(file.originalname)}`)
    }
})
const videoUpload = multer({ storage: fileStorage }).single('file')

exports.getUniqueId = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let count = 0;
        const orgData = await Organization.findOne({ id : orgId }).select('studentCount settings').exec();

        if (orgData) {
            const settings = orgData.settings??[];
            const schoolStudentCount = orgData.studentCount??0;
            let prefix = '';
            if (settings) {
                const key = settings.find(i => i.key === 'prefix');
                prefix = key?.value??'';
            }
            let uniqueId = prefix+parseInt(1);
            let newSchoolStudent = 1;
            if (schoolStudentCount > 0) {
                newSchoolStudent = parseInt(schoolStudentCount) + parseInt(1);
                uniqueId = prefix+newSchoolStudent;
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(uniqueId));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.addNew = async (req, res) => {
    try {

        const type = req.body.t;
        const studentId = req.body.sid;
        const orgId = req.user.orgId;
        const classId = req.body.c;
        const divId = req.body.b;
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('_id id').sort({'createdDate' : -1});
        let savedStudent = {};
        switch (type) {
            case 'personal':
                let uniqueId = req.body.ui;
                const orgData = await Organization.findOne({
                    deletedDate: null,
                    id: orgId
                }).select('studentCount settings');

                const schoolStudentCount = orgData?.studentCount ?? 0;
                if (!uniqueId) {
                    const settings = orgData?.settings ?? [];
                    let prefix = '';
                    if (settings.length > 0) {
                        const prefixSetting = settings.find(i => i.key === 'prefix');
                        prefix = prefixSetting?.value ?? '';
                    }
                    const newSchoolStudent = schoolStudentCount + 1;
                    uniqueId = `${prefix}${newSchoolStudent}`;
                }

                const classData = await Class.findOne({ deletedDate: null, id: classId }).select('_id id');

                let divData = {};
                if (divId) {
                    divData = await Division.findOne({ deletedDate: null, id: divId }).select('_id id studentCount');
                    if (divData) {
                        const studentCount = divData.studentCount ?? 0;
                        await Division.findOneAndUpdate(
                            { id: divData.id },
                            { $set: { studentCount: studentCount + 1 } },
                            { new: true, upsert: false }
                        ).exec();
                    }
                }
                savedStudent = await savePersonalDetails(req, classData, divData, academicData, uniqueId);

// Update the organization's student count
                await Organization.findOneAndUpdate(
                    { id: orgId },
                    { $set: { studentCount: schoolStudentCount + 1 } },
                    { new: true, upsert: false }
                ).exec();
                break;

            case 'contact':
                savedStudent = await saveContactDetails(req);
                break;

            case 'guardian':
                await saveGuardianData(req, studentId);
                break;

            case 'parents':
                await saveParentData(req, studentId);
                break;

            case 'health':
                await saveHealthData(req, studentId);
                break;

            case 'previous':
                await savePreviousData(req, studentId);
                break;

        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Student has been created successfully",
            i: savedStudent?.id??studentId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }

}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId : req.user.orgId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            const userQuery = {
                $or: [
                    { firstName: new RegExp(searchString, 'i') },
                    { lastName: new RegExp(searchString, 'i') },
                    { phoneNumber: new RegExp(searchString, 'i') }
                ]
            };
            const userList = await User.find(userQuery).select('id').exec();
            if (userList) {
                const userIds = userList.map(item => item.id);
                query.$or = [
                    { parentId: { $in: userIds } },
                    { firstName: new RegExp(searchString, 'i') },
                    { middleName: new RegExp(searchString, 'i') },
                    { lastName: new RegExp(searchString, 'i') },
                    { uniqueId: new RegExp(searchString, 'i') }
                ];
            } else {
                query.$or = [
                    { firstName: new RegExp(searchString, 'i') },
                    { middleName: new RegExp(searchString, 'i') },
                    { lastName: new RegExp(searchString, 'i') },
                    { uniqueId: new RegExp(searchString, 'i') }
                ];
            }
        }
        if (req.query.ci) {
            query.classId = req.query.ci;
        }
        if (req.query.di) {
            query.divisionId = req.query.di;
        }
        if (req.query.gi) {
            query.parentId = req.query.gi;
        }
        if (req.query.iw) {
            query.isWithdraw = true;
        } else {
            query.isActive = true;
        }

        if (req.query.ai === '') {
            //TAKE LATEST ACADEMIC YEAR ID
            const academicData = await getLatestAcademicYear(req.user.orgId);
            query.academicYearId = academicData.id;
        }

        query.deletedDate = { '$eq': null };

        const fields = 'id regNo firstName middleName lastName isActive isCompleted parentId uniqueId gender';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        let order = { createdDate: -1 };

        const list = await Student.find(query).populate('academicYear', 'name startDate endDate').select(fields).sort(order).limit(limit).skip(skip).
        populate('parent', 'id firstName lastName phoneNumber').
        populate('class', 'id name').
        populate('division', 'id name').exec();

        const al = req.query.al === 'true'; // Ensure it's a boolean
        const sortOrder = req.query.or; // Expecting '-1' for descending and anything else for ascending
        const genderFilter = req.query.g; // The gender to filter by

// Gender priority mapping for sorting
        const getGenderPriority = (gender) => {
            const genderMap = {
                Female: 0,
                Male: 1,
                Other: 2,
            };
            return genderMap[gender] || 2; // Default to 2 (Other) if gender is unknown
        };

// Sorting function
        const sortList = (list, genderPriority, sortOrder) => {
            return list.sort((a, b) => {
                const genderDiff = genderPriority[a.gender] - genderPriority[b.gender];

                if (genderDiff !== 0) {
                    return genderDiff; // Sort by gender priority
                } else {
                    // Sort by name based on the specified sortOrder
                    return sortOrder === '-1'
                        ? b.firstName.localeCompare(a.firstName) // Descending order
                        : a.firstName.localeCompare(b.firstName); // Ascending order
                }
            });
        };

// Main sorting logic
        if (al) {
            let genderPriority;

            if (genderFilter === 'Female') {
                genderPriority = { Female: 0, Male: 1, Other: 2 };
            } else if (genderFilter === 'Male') {
                genderPriority = { Male: 0, Female: 1, Other: 2 };
            } else {
                genderPriority = { Other: 0, Female: 1, Male: 2 };
            }

            sortList(list, genderPriority, sortOrder);
        } else {
            // If not filtering by 'al', just sort by gender
            const genderPriority = {
                Female: getGenderPriority(genderFilter),
                Male: getGenderPriority(genderFilter),
                Other: getGenderPriority(genderFilter),
            };

            list.sort((a, b) => {
                return getGenderPriority(a.gender) - getGenderPriority(b.gender);
            });
        }


        const totalItems = await Student.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            const parent = list[i].parent;
            const guardianPhone = parent?.get('phoneNumber');
            const guarFirstName = parent?.get('firstName');
            const guarLastName = parent?.get('lastName');
            let guardian = guarFirstName;
            if (guarLastName) {
                guardian = guarFirstName + ' ' + guarLastName;
            }
            const classData = list[i].class;
            const division = list[i].division;
            const firstName = list[i].firstName;
            const middleName = list[i].middleName;
            const lastName = list[i].lastName;
            let name = firstName;
            if (middleName) {
                name = firstName + ' ' + middleName;
            }
            if (lastName) {
                name = name + ' ' + lastName;
            }
            result.push({
                i: list[i].id,
                u: list[i].uniqueId,
                a: list[i].regNo,
                n: name,
                ge: list[i].gender,
                c: classData?.get('name'),
                ci: classData?.get('id'),
                d: division?.get('name'),
                di: division?.get('id'),
                g: guardian,
                an: list[i].academicYear?.get('name'),
                sd: list[i].academicYear?.get('startDate'),
                ed: list[i].academicYear?.get('endDate'),
                gi: list[i].parentId,
                gp: guardianPhone,
                s: list[i].isActive,
                ic: list[i].isCompleted
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const id = req.params.id;
        const type = req.query.t;
        let item = {};
        let fields = {};
        let result = {};
        let count = 0;
        const student = await Student.findOne({ id : id }).select('isActive isWithdraw withdrawDate withdrawNote isCompleted isPersonalCompleted isContactCompleted isGuardianCompleted isParentCompleted isHealthCompleted').populate('withdrawBy', 'firstName lastName').exec();

        if (type) {
            if (student.isCompleted) {
                count = 6;
            } else {
                if (student.isPersonalCompleted) {
                    count++;
                }
                if (student.isContactCompleted) {
                    count++;
                }
                if (student.isGuardianCompleted) {
                    count++;
                }
                if (student.isParentCompleted) {
                    count++;
                }
                if (student.isHealthCompleted) {
                    count++;
                }
            }

            switch (type) {
                case 'personal':
                    fields = 'id uniqueId regNo joiningDate rollNo firstName middleName lastName dob gender ' +
                        'blood birthPlace nationality motherTongue feeWaiverCategory religion caste house category aadhar isCompleted ' +
                        'birthCertificate markList casteCertificate transferCertificate migrationCertificate affidavit isPersonalCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).
                    populate('class', 'id name').
                    populate('division', 'id name').
                    populate('feeWaiverCategoryVal', 'id name').
                    populate('religionVal', 'id name').
                    populate('casteVal', 'id name').
                    populate('categoryVal', 'id name').
                    populate('houseVal', 'id name');
                    result = await getStudentResult(type, item);

                    //GET DUE AMOUNT
                    const academicData = await getLatestAcademicYear(req.user.orgId);
                    const academicId = academicData.id;
                    let query = { academicId: academicId, orgId: req.user.orgId, studentId : id, deletedDate: null };
                    const order = { createdDate: -1 };

                    let totalAmount = 0;
                    const list = await FeeCollection.find(query)
                        .select('id feeTerm amount discount subFeeCategoryId createdDate')
                        .populate('subFeeCategory')
                        .populate('feeWaiverCategory')
                        .sort(order)
                        .exec();

                    const feeWaiverVal = result.fwci;

                    const dueSum = await getDueSum(list, feeWaiverVal);
                    result.due = dueSum;

                    break;

                case 'contact':
                    fields = 'id country state city pin phone mobile email isSameAddress presentAddress permanentAddress isContactCompleted isCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'guardian':
                    fields = 'id relation isGuardianCompleted isCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).populate(
                        'parent', 'firstName lastName education occupation income country' +
                        ' state city phoneNumber ' +
                        ' mobile email address');
                    result = await getStudentResult(type, item);
                    break;

                case 'parents':
                    fields = 'id fatherName fatherMobile fatherJob motherName motherMobile motherJob isParentCompleted isCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'health':
                    fields = 'id complexion weight height identificationMark clinicalHistory allergicHistory isHealthCompleted isCompleted ' +
                        'emerContactName emerContactNumber';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'previous':
                    fields = 'id prevSchoolName prevSchoolAddress qualification birthCertificate ' +
                        'migrationCertificate casteCertificate transferCertificate markList affidavit isCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'activity':
                    fields = 'id uniqueId regNo rollNo firstName middleName lastName dob house';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields)
                        .populate(
                            'parent', 'firstName lastName phoneNumber');
                    result = await getStudentResult(type, item);
                    break;

                case 'collection':
                    fields = 'id orgId uniqueId regNo joiningDate rollNo firstName middleName lastName dob gender ' +
                        'blood birthPlace nationality parentId motherTongue feeWaiverCategory academicYearId religion caste house ' +
                        'category aadhar isCompleted isPersonalCompleted';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).
                    populate('class', 'id name').populate('division', 'id name').
                    populate('feeWaiverCategoryVal', 'id name').
                    populate('religionVal', 'id name').
                    populate('houseVal', 'id name').
                    populate('categoryVal', 'id name').
                    populate('casteVal', 'id name').populate(
                        'parent', 'firstName lastName education occupation income country' +
                        ' state city phoneNumber ' +
                        ' mobile email address');
                    result = await getStudentResult(type, item);
                    break;
            }
        }
        if (item) {
            result.icc = count;
            if (student.isWithdraw) {
               const withdrawBy =  [student.withdrawBy.get('firstName'), student.withdrawBy.get('firstName')]
                    .filter(name => name)
                    .join(' ');
                result.iw = student.isWithdraw;
                result.wb = withdrawBy;
                result.wd = student.withdrawDate;
                result.wn = student.withdrawNote;
                result.wdoc = await getFileUrl(item.id, 'WITHDRAW_DOC')??null;
            }
            result.icc = count;
            result.icc = count;
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.exportStudents = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { isActive : true, orgId : req.user.orgId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.$or = [{firstName: new RegExp(searchString, 'i')}, {middleName: new RegExp(searchString, 'i')},
                {lastName: new RegExp(searchString, 'i')}];
        }
        if (req.query.ci) {
            query.classId = req.query.ci;
        }
        if (req.query.di) {
            query.divisionId = req.query.di;
        }
        if (req.query.gi) {
            query.parentId = req.query.gi;
        }

        if (req.query.ai === '') {
            //TAKE LATEST ACADEMIC YEAR ID
            const academicData = await getLatestAcademicYear(req.user.orgId);
            query.academicYearId = academicData.id;
        }

        query.deletedDate = { '$eq': null };

        let fields = 'id regNo firstName middleName lastName isActive parentId uniqueId';
        if (req.query.f) {
            fields = req.query.f.replace(/,/g, ' ');
        }
        const order = { createdDate: -1 };
        const list = await Student.find(query).populate('academicYear', 'name startDate endDate').populate('feeWaiverCategoryVal', 'name').
        populate('parent', 'id firstName lastName phoneNumber').
        populate('class', 'id name').
        populate('religionVal', 'id name').
        populate('casteVal', 'id name').
        populate('houseVal', 'id name').
        populate('categoryVal', 'id name').
        populate('division', 'id name').select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Student.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            const parent = list[i].parent;
            const guardianPhone = parent?.get('phoneNumber');
            const guarFirstName = parent?.get('firstName');
            const guarLastName = parent?.get('lastName');
            let guardian = guarFirstName;
            if (guarLastName) {
                guardian = guarFirstName + ' ' + guarLastName;
            }
            const classData = list[i].class;
            const division = list[i].division;
            const firstName = list[i].firstName;
            const middleName = list[i].middleName;
            const lastName = list[i].lastName;
            let name = firstName;
            if (middleName) {
                name = firstName + ' ' + middleName;
            }
            if (lastName) {
                name = name + ' ' + lastName;
            }
            const parentFirstName = list[i].firstName;
            const parentLastName = list[i].lastName;
            let parentName = firstName;
            if (lastName) {
                parentName = parentFirstName + ' ' + parentLastName;
            }
            result.push({
                uniqueId: list[i].uniqueId,
                joiningDate: list[i].joiningDate,
                regNo: list[i].regNo,
                firstName: list[i].firstName,
                middleName: list[i].middleName,
                lastName: list[i].lastName,
                dob: list[i].dob,
                gender: list[i].gender,
                blood: list[i].blood,
                birthPlace: list[i].birthPlace,
                nationality: list[i].nationality,
                motherTongue: list[i].motherTongue,
                feeWaiverCategory: list[i].feeWaiverCategoryVal?.get('name'),
                religion: list[i].religionVal?.get('name'),
                caste: list[i].casteVal?.get('name'),
                house: list[i].houseVal?.get('name'),
                category: list[i].categoryVal?.get('name'),
                aadhar: list[i].aadhar,
                name: name,
                class: classData?.get('name'),
                division: division?.get('name'),
                guardian: guardian,
                guardianPhone: guardianPhone,
                country: list[i].country,
                state: list[i].state,
                city: list[i].city,
                pin: list[i].pin,
                phone: list[i].phone,
                mobile: list[i].mobile,
                email: list[i].email,
                presentAddress: list[i].presentAddress,
                permanentAddress: list[i].permanentAddress,
                parentName: parentName,
                education: list[i].parent?.education,
                occupation: list[i].parent?.occupation,
                income: list[i].parent?.income,
                parentCountry: list[i].parent?.country,
                fatherName: list[i].fatherName,
                fatherMobile: list[i].fatherMobile,
                fatherJob: list[i].fatherJob,
                motherName: list[i].motherName,
                motherMobile: list[i].motherMobile,
                motherJob: list[i].motherJob,
                complexion: list[i].complexion,
                weight: list[i].weight,
                height: list[i].height,
                identificationMark: list[i].identificationMark,
                emerContactName: list[i].emerContactName,
                emerContactNumber: list[i].emerContactNumber,
                clinicalHistory: list[i].clinicalHistory,
                allergicHistory: list[i].allergicHistory,
                prevSchoolName: list[i].prevSchoolName,
                prevSchoolAddress: list[i].prevSchoolAddress,
                qualification: list[i].qualification
            });
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            fields: req.query.f?.split(','),
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.changeStatus = async (req, res) => {
    try {

        const dataToUpdate = {
            isActive: req.body.ia
        }
        const updatedItem = await Class.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Student status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.updateDivision = async (req, res) => {
    try {

        const division = req.body.d;
        const studentId = req.params.id;
        const divData = await Division.findOne({ id : division }).select('_id');
        const dataToUpdate = {
            divisionId: division,
            division: divData._id
        }
        const updatedItem = await Student.findOneAndUpdate({ id: studentId }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {

            //DELETE STUDENT CLASS LINK
            const studentClassLink = await StudentClassLink.findOne(
                { studentId : updatedItem.id,
                    classId : updatedItem.classId,
                    academicId : updatedItem.academicYearId
                }).select('id');
            await StudentClassLink.findOneAndUpdate({ id: studentClassLink.id }, { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Division updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const type = req.body.t;
        const studentId = req.params.id;
        const orgId = req.user.orgId;
        const classId = req.body.c;
        const divId = req.body.b;
        const feeWaiverId = req.body.fwc;
        const religionId = req.body.rg;
        const casteId = req.body.ct;
        const houseId = req.body.h;
        const categoryId = req.body.sc;
        //TAKE LATEST ACADEMIC YEAR ID
        const studentData = await Student.findOne({ id : studentId, deletedDate : null }).select('id classId divisionId guardianPhone').populate('parent', 'id');
        const parentUserArr = studentData.parent;
        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('_id id').sort({'createdDate' : -1});
        const classData = await Class.findOne({ deletedDate : null, id : classId }).select('_id id');
        const divData = await Division.findOne({ deletedDate : null, id : divId }).select('_id id');
        const feeWaiver = await FeeWaiverCategory.findOne({ deletedDate : null, id : feeWaiverId }).select('_id id');
        const religion = await Religion.findOne({ deletedDate : null, id : religionId }).select('_id id');
        const caste = await Caste.findOne({ deletedDate : null, id : casteId }).select('_id id');
        const house = await House.findOne({ deletedDate : null, id : houseId }).select('_id id');
        const category = await Category.findOne({ deletedDate : null, id : categoryId }).select('_id id');
        let savedStudent = {};
        switch (type) {
            case 'personal':
                const personalDetails = {
                    regNo: req.body.rn,
                    joiningDate: req.body.jd,
                    class: classData._id,
                    classId: classId,
                    division: divData?._id,
                    divisionId: divId,
                    firstName: req.body.fn,
                    middleName: req.body.mn,
                    lastName: req.body.ln,
                    dob: req.body.dob,
                    dobDate: typeof req.body.dob === 'string' ? req.body.dob.substr(5, 5) : null, // Safely handle non-string values
                    gender: req.body.g,
                    blood: req.body.bg,
                    birthPlace: req.body.bp,
                    nationality: req.body.nl,
                    rollNo: req.body.rl,
                    motherTongue: req.body.mt,
                    feeWaiverCategory: req.body.fwc,
                    feeWaiverCategoryVal: feeWaiver._id,
                    religion: req.body.rg,
                    religionVal: religion?._id,
                    caste: req.body.ct,
                    casteVal: caste?._id,
                    house: req.body.h,
                    houseVal: house?._id,
                    category: req.body.sc,
                    categoryVal: category?._id,
                    aadhar: req.body.ad,
                    birthCertificate: req.body.bc,
                    markList: req.body.ml,
                    casteCertificate: req.body.cc,
                    transferCertificate: req.body.tc,
                    migrationCertificate: req.body.mc,
                    affidavit: req.body.af,
                    academicId: academicData.id,
                    academic: academicData._id,
                    isActive: req.body.ia,
                    lastUpdatedBy: req.user.id,
                    isPersonalCompleted: true,
                    lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                };
                savedStudent = await Student.findOneAndUpdate({id: studentId}, {$set: personalDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();

                const stClassLink = await StudentClassLink.findOne({
                    studentId : studentId, academicId : academicData.id, deletedDate : null }).
                select('id classId divisionId');
                if (stClassLink) {
                    const studentClassData = {
                        class: classData._id,
                        classId: classData.id,
                        division: divData?._id,
                        divisionId: divData?.id
                    }
                    if (stClassLink.classId !== classId || stClassLink.divisionId !== divId) {
                        await StudentClassLink.findOneAndUpdate({id: stClassLink.id}, {$set: studentClassData}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                }

                break;

            case 'contact':
                const contactDetails = {
                    presentAddress: req.body.pa,
                    permanentAddress: req.body.pma,
                    isSameAddress: req.body.is,
                    city: req.body.cy,
                    pin: req.body.p,
                    country: req.body.cn,
                    state: req.body.st,
                    phone: req.body.pn,
                    mobile: req.body.m,
                    email: req.body.e,
                    isContactCompleted: true
                };
                await Student.findOneAndUpdate({id: studentId}, {$set: contactDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                break;
            case 'guardian':
                const guardianDetails = {
                    guardianName: req.body.gn,
                    relation: req.body.gr,
                    isGuardianCompleted: true
                };
                await Student.findOneAndUpdate({id: studentId}, {$set: guardianDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();

                let parentUserData = {};
                const parentData = {
                    firstName: req.body.gn,
                    education: req.body.ge,
                    occupation: req.body.go,
                    income: req.body.gi,
                    address: req.body.ga,
                    city: req.body.gc,
                    country: req.body.gcn,
                    state: req.body.gs,
                    phoneNumber: await formatPhoneNumber(req.body.gp),
                    email: req.body.gem,
                    mobile: req.body.gm
                };
                if (studentData.guardianPhone !== req.body.gp) {
                    const phone = await formatPhoneNumber(req.body.gp);
                    const parentArr = await User.findOne({ phoneNumber: phone, deletedDate : null }).select('id');

                    if (!parentArr) {
                        parentData.id = getUuid();
                        parentData.roles = 'USER';
                        const parentUser = new User(parentData);
                        parentUserData = await parentUser.save();
                    } else {
                        parentUserData = await User.findOneAndUpdate({id: parentArr.id}, {$set: parentData}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                } else {
                    parentUserData = await User.findOneAndUpdate({id: parentUserArr.get('id')}, {$set: parentData}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }

                //GET STUDENT CLASS LINK
                const studentClassLinkArr = await StudentClassLink.findOne({ studentId : studentId,
                    classId : studentData.classId, /*divisionId : studentData.divisionId*/ }).select('_id id');
                await Student.findOneAndUpdate({id: studentId},
                    {
                        $set:
                            {parentId : parentUserData.id, parent : parentUserData._id, studentClassLink: studentClassLinkArr._id, studentClassLinkId: studentClassLinkArr.id}
                    }, {new: true, upsert: false, useFindAndModify: false}).exec();

                let orgMemLink = await OrganizationMemberLink.findOne({
                    orgId: orgId,
                    user: parentUserData._id,
                    deletedDate: null
                }).select('id role');

                if (!orgMemLink) {
                    const orgMemLinkData = new OrganizationMemberLink({
                        id: getUuid(),
                        orgId: req.user.orgId,
                        user: parentUserData._id,
                        uId: makeid(6),
                        role: 'PARENT',
                        status: 'ACTIVE',
                        createdBy: req.user.id,
                        createdDate: new Date(),
                        deletedDate: null
                    });
                    orgMemLinkData.save();
                } else {
                    const roles = orgMemLink.role;
                    //CHECK WHETHER THE USER HAS PARENT ROLE
                    if (roles.indexOf('PARENT') === -1) {
                        roles.push('PARENT');
                        await OrganizationMemberLink.findOneAndUpdate({id: orgMemLink.id}, {$set: {role: roles}}, {
                            new: true,
                            upsert: false,
                            useFindAndModify: false
                        }).exec();
                    }
                }
                break;

            case 'parents':
                const parentDetails = {
                    fatherName: req.body.pfn,
                    fatherMobile: req.body.pfm,
                    fatherJob: req.body.pfj,
                    motherName: req.body.pmn,
                    motherMobile: req.body.pmm,
                    motherJob: req.body.pmj,
                    isParentCompleted: true
                };
                await Student.findOneAndUpdate({id: studentId}, {$set: parentDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                break;

            case 'health':
                const healthDetails = {
                    complexion: req.body.hdc,
                    weight: req.body.hw,
                    height: req.body.hh,
                    identificationMark: req.body.hm,
                    clinicalHistory: req.body.hch,
                    allergicHistory: req.body.hah,
                    emerContactName: req.body.hen,
                    emerContactNumber: req.body.hec,
                    isHealthCompleted: true
                };
                await Student.findOneAndUpdate({id: studentId}, {$set: healthDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                break;

            case 'previous':
                const previousDetails = {
                    isCompleted: true,
                    prevSchoolName: req.body.psn,
                    prevSchoolAddress: req.body.psa,
                    qualification: req.body.pq
                };
                await Student.findOneAndUpdate({id: studentId}, {$set: previousDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                break;

        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Student has been created successfully",
            i: savedStudent?.id??studentId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }

}

exports.deleteStudent = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Student.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            //DELETE STUDENT CLASS LINK
            const studentClassLink = await StudentClassLink.findOne(
                { studentId : updatedItem.id,
                    classId : updatedItem.classId,
                    //divisionId : updatedItem.divisionId,
                    academicId : updatedItem.academicId
                }).select('id');
            await StudentClassLink.findOneAndUpdate({ id: studentClassLink?.id }, { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Student status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Class does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

async function savePersonalDetails(req, classData, divData, academicData, uniqueId = '')
{
    const feeWaiverCat = req.body.fwc;
    let feeWaiverCatData = {};
    if (feeWaiverCat) {
        feeWaiverCatData = await FeeWaiverCategory.findOne({id: feeWaiverCat}).select('_id');
    }
    const religion = req.body.rg;
    let religionData = {};
    if (religion) {
        religionData = await Religion.findOne({id: religion}).select('_id');
    }
    const caste = req.body.ct;
    let casteData = {};
    if (caste) {
        casteData = await Caste.findOne({id: caste}).select('_id');
    }
    const house = req.body.h;
    let houseData = {};
    if (house) {
        houseData = await House.findOne({id: house}).select('_id');
    }
    const category = req.body.sc;
    let categoryData = {};
    if (category) {
        categoryData = await Category.findOne({id: category}).select('_id');
    }
    const studentData = new Student({
        id: getUuid(),
        isPersonalCompleted: true,
        orgId: req.user.orgId,
        uniqueId: uniqueId,
        regNo: req.body.rn,
        academicYearId: academicData.id,
        joiningDate: req.body.jd,
        class: classData._id,
        classId: classData.id,
        division: divData?._id,
        divisionId: divData?.id,
        firstName: req.body.fn,
        middleName: req.body.mn,
        lastName: req.body.ln,
        dob: req.body.dob,
        gender: req.body.g,
        blood: req.body.bg,
        birthPlace: req.body.bp,
        nationality: req.body.nl,
        rollNo: req.body.rl,
        motherTongue: req.body.mt,
        feeWaiverCategory: req.body.fwc,
        feeWaiverCategoryVal: feeWaiverCatData?._id,
        religion: req.body.rg,
        religionVal: religionData?._id,
        caste: req.body.ct,
        casteVal: casteData?._id,
        house: req.body.h,
        houseVal: houseData?._id,
        category: req.body.sc,
        categoryVal: categoryData?._id,
        aadhar: req.body.ad,
        birthCertificate: req.body.bc,
        markList: req.body.ml,
        casteCertificate: req.body.cc,
        transferCertificate: req.body.tc,
        migrationCertificate: req.body.mc,
        affidavit: req.body.af,
        academicId: academicData.id,
        academic: academicData._id,
        isActive: req.body.i,
        deletedDate: null,
        createdBy: req.user.id,
        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
    });
    const savedStudent = await studentData.save();
    //SAVE TO STUDENT CLASS LINK
    const studentClassLink = {
        id: getUuid(),
        orgId: req.user.orgId,
        student: savedStudent._id,
        studentId: savedStudent.id,
        academicId: academicData.id,
        class: classData._id,
        classId: classData.id,
        division: divData?._id,
        divisionId: divData?.id,
        academicYear: academicData._id,
        isActive: true,
        deletedDate: null,
        createdBy: req.user.id,
        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
    };
    new StudentClassLink(studentClassLink).save();

    return savedStudent;
}

async function saveContactDetails(req) {
    const contactDetails = {
        presentAddress: req.body.pa,
        isSameAddress: req.body.is,
        isContactCompleted: true,
        permanentAddress: req.body.pma,
        city: req.body.cy,
        pin: req.body.p,
        country: req.body.cn,
        state: req.body.st,
        phone: req.body.pn,
        mobile: req.body.m,
        email: req.body.e
    };
    await Student.findOneAndUpdate({id: req.body.sid}, {$set: contactDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
}

async function saveGuardianData(req, studentId)
{
    const phone = await formatPhoneNumber(req.body.gp);
    const guardianDetails = {
        guardianName: req.body.gn,
        guardianPhone: phone,
        isGuardianCompleted: true,
        relation: req.body.gr
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: guardianDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
    const parentArr = await User.findOne({ phoneNumber: phone, deletedDate : null }).select('id');
    let parentUserData = {};
    const parentData = {
        firstName: req.body.gn,
        education: req.body.ge,
        occupation: req.body.go,
        income: req.body.gi,
        address: req.body.ga,
        city: req.body.gc,
        country: req.body.gcn,
        state: req.body.gs,
        phoneNumber: await formatPhoneNumber(req.body.gp),
        email: req.body.gem,
        mobile: req.body.gm
    };
    if (!parentArr) {
        parentData.id = getUuid();
        parentData.roles = 'USER';
        const parentUser = new User(parentData);
        parentUserData = await parentUser.save();
    } else {
        parentUserData = await User.findOneAndUpdate({id: parentArr.id}, {$set: parentData}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();
    }
    //GET STUDENT CLASS LINK
    const studentArr = await Student.findOne({ id : studentId }).select('classId divisionId');
    const studentClassLinkArr = await StudentClassLink.findOne({ studentId : studentId,
        classId : studentArr.classId/*, divisionId : studentArr.divisionId*/ }).select('_id id');
    await Student.findOneAndUpdate({id: studentId},
        {
            $set:
                {parentId : parentUserData.id, parent : parentUserData._id, studentClassLink: studentClassLinkArr?._id, studentClassLinkId: studentClassLinkArr?.id}
        }, {new: true, upsert: false, useFindAndModify: false}).exec();

    let orgMemLink = await OrganizationMemberLink.findOne({
        orgId: req.user.orgId,
        user: parentUserData._id,
        deletedDate: null
    }).select('id role');

    if (!orgMemLink) {
        const orgMemLinkData = new OrganizationMemberLink({
            id: getUuid(),
            orgId: req.user.orgId,
            user: parentUserData._id,
            uId: makeid(6),
            role: 'PARENT',
            status: 'ACTIVE',
            createdBy: req.user.id,
            createdDate: new Date(),
            deletedDate: null
        });
        orgMemLinkData.save();
    } else {
        const roles = orgMemLink.role;
        //CHECK WHETHER THE USER HAS PARENT ROLE
        if (roles.indexOf('PARENT') === -1) {
            roles.push('PARENT');
            await OrganizationMemberLink.findOneAndUpdate({id: orgMemLink.id}, {$set: {role: roles}}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        }
    }
}

async function saveParentData(req, studentId)
{
    const parentDetails = {
        fatherName: req.body.pfn,
        isParentCompleted: true,
        fatherMobile: req.body.pfm,
        fatherJob: req.body.pfj,
        motherName: req.body.pmn,
        motherMobile: req.body.pmm,
        motherJob: req.body.pmj
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: parentDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();

}

async function saveHealthData(req, studentId) {

    const healthDetails = {
        isHealthCompleted: true,
        complexion: req.body.hdc,
        weight: req.body.hw,
        height: req.body.hh,
        identificationMark: req.body.hm,
        clinicalHistory: req.body.hch,
        allergicHistory: req.body.hen,
        emerContactName: req.body.hen,
        emerContactNumber: req.body.hec
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: healthDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
}

async function savePreviousData(req, studentId) {

    const previousDetails = {
        isCompleted: true,
        prevSchoolName: req.body.psn,
        prevSchoolAddress: req.body.psa,
        qualification: req.body.pq
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: previousDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
}

async function getStudentResult(type, item) {

    let result = {};
    switch (type) {
        case 'personal':
            result = {
                i: item.id,
                ui: item.uniqueId,
                rn: item.regNo,
                jd: item.joiningDate,
                c: item.class.get('id'),
                cn: item.class.get('name'),
                b: item.division?.get('id'),
                dn: item.division?.get('name'),
                fn: item.firstName,
                mn: item.middleName,
                ln: item.lastName,
                dob: item.dob,
                g: item.gender,
                bg: item.blood,
                bp: item.birthPlace,
                nl: item.nationality,
                rl: item.rollNo,
                sad: item.aadhar,
                mt: item.motherTongue,
                fwci: item.feeWaiverCategory,
                fwc: item.feeWaiverCategoryVal?.get('name'),
                rgi: item.religion,
                rg: item.religionVal?.get('name'),
                cti: item.caste,
                ct: item.casteVal?.get('name'),
                shi: item.house,
                sh: item.houseVal?.get('name'),
                cai: item.category,
                ca: item.categoryVal?.get('name'),
                bc: item.birthCertificate,
                ml: item.markList,
                cc: item.casteCertificate,
                tc: item.transferCertificate,
                mc: item.migrationCertificate,
                af: item.affidavit,
                imc: item.isPersonalCompleted,
                ic: item.isCompleted,
                im: await getFileUrl(item.id, 'STUDENT_IMAGE')
            }
            break;

        case 'contact':
            result = {
                i: item.id,
                cn: item.country,
                st: item.state,
                cy: item.city,
                p: item.pin,
                pn: item.phone,
                m: item.mobile,
                e: item.email,
                pa: item.presentAddress,
                is: item.isSameAddress,
                pma: item.permanentAddress,
                imc: item.isContactCompleted,
                ic: item.isCompleted
            }
            break;
        case 'guardian':
            const parent = item.parent;
            const guarFirstName = parent?.get('firstName');
            const guarLastName = parent?.get('lastName');
            let guardian = guarFirstName;
            if (guarLastName) {
                guardian = guarFirstName + ' ' + guarLastName;
            }
            result = {
                i: item.id,
                gn: guardian,
                gr: item.relation,
                ge: parent?.get('education'),
                go: parent?.get('occupation'),
                gi: parent?.get('income'),
                ga: parent?.get('address'),
                gc: parent?.get('city'),
                gcn: parent?.get('country'),
                gs: parent?.get('state'),
                gp: parent?.get('phoneNumber'),
                gm: parent?.get('mobile'),
                gem: parent?.get('email'),
                imc: item.isGuardianCompleted,
                ic: item.isCompleted
            }
            break;

        case 'parents':
            result = {
                i: item.id,
                pfn: item.fatherName,
                pfm: item.fatherMobile,
                pfj: item.fatherJob,
                pmn: item.motherName,
                pmm: item.motherMobile,
                pmj: item.motherJob,
                imc: item.isParentCompleted,
                ic: item.isCompleted
            }
            break;

        case 'health':
            result = {
                i: item.id,
                hdc: item.complexion,
                hw: item.weight,
                hh: item.height,
                hm: item.identificationMark,
                hch: item.clinicalHistory,
                hah: item.allergicHistory,
                hen: item.emerContactName,
                hec: item.emerContactNumber,
                imc: item.isHealthCompleted,
                ic: item.isCompleted
            }
            break;

        case 'previous':
            result = {
                i: item.id,
                psn: item.prevSchoolName,
                psa: item.prevSchoolAddress,
                pq: item.qualification,
                imc: item.isCompleted,
                ic: item.isCompleted,
                bc: item.birthCertificate,
                hc: item.healthCertificate,
                ml: item.markList,
                cc: item.casteCertificate,
                tc: item.transferCertificate,
                mc: item.migrationCertificate,
                af: item.affidavit,
                mld: await getFileUrl(item.id, 'STUDENT_MARK_DOC'),
                bcd: await getFileUrl(item.id, 'STUDENT_BIRTH_CERTIFICATE'),
                tcd: await getFileUrl(item.id, 'STUDENT_TRANSFER_CERTIFICATE'),
                ccd: await getFileUrl(item.id, 'STUDENT_CASTE_CERTIFICATE'),
                mcd: await getFileUrl(item.id, 'STUDENT_MIGRATION_CERTIFICATE'),
                ad: await getFileUrl(item.id, 'STUDENT_AFFIDAVIT')
            }
            break;
        case 'activity':
            const parentData = item.parent;
            const guardFirstName = parentData?.get('firstName');
            const guardLastName = parentData?.get('lastName');
            let guardianName = guardFirstName;
            if (guardLastName) {
                guardianName = guardFirstName + ' ' + guardLastName;
            }
            const pendingHWCount = await HomeworkStudentLink.countDocuments({ studentId : item.id, deletedDate : null, isCompleted : false });
            const pendingCWCount = await ClassWorkStudentLink.countDocuments({ studentId : item.id, deletedDate : null, isCompleted : false });
            result = {
                i: item.id,
                ui: item.uniqueId,
                rn: item.regNo,
                fn: item.firstName,
                mn: item.middleName,
                ln: item.lastName,
                dob: item.dob,
                rl: item.rollNo,
                sh: item.house,
                gn: guardianName,
                gp: parentData.get('phoneNumber'),
                imc: item.isGuardianCompleted,
                phc: pendingHWCount,
                pcc: pendingCWCount,
            }
            break;

        case 'collection':
            const parentDataVal = item.parent;
            const parentId = item.parentId;
            const guardiFirstName = parentDataVal?.get('firstName');
            const guardiLastName = parentDataVal?.get('lastName');
            let guardianNames = guardiFirstName;
            if (guardiLastName) {
                guardianNames = guardiFirstName + ' ' + guardiLastName;
            }
            //Get siblings
            let sib = [];
            const siblings = await Student.find({ isActive : true, parentId : parentId, id : {'$ne' : item.id}, deletedDate : null, academicYearId : item.academicYearId }).select('id regNo uniqueId firstName feeWaiverCategory middleName lastName')
                .populate('class', 'id name').populate('division', 'id name').
                populate('feeWaiverCategoryVal', 'id name');
            for (let i = 0 ; i < siblings.length; i++) {
                sib.push({
                    n: [siblings[i].firstName, siblings[i].middleName, siblings[i].lastName]
                        .filter(name => name)
                        .join(' '),
                    c: siblings[i].class?.get('name'),
                    i: siblings[i].id,
                    u: siblings[i].uniqueId,
                    an: siblings[i].regNo,
                    d: siblings[i].division?.get('name')
                })
            }
            const orgData = await Organization.findOne({ id : item.orgId }, {_id: 0}).select('settings');
            result = {
                i: item.id,
                ui: item.uniqueId,
                rn: item.regNo,
                jd: item.joiningDate,
                c: item.class.get('id'),
                cn: item.class.get('name'),
                b: item.division?.get('id'),
                dn: item.division?.get('name'),
                fn: item.firstName,
                mn: item.middleName,
                ln: item.lastName,
                dob: item.dob,
                g: item.gender,
                bg: item.blood,
                bp: item.birthPlace,
                nl: item.nationality,
                rl: item.rollNo,
                sad: item.aadhar,
                mt: item.motherTongue,
                fwci: item.feeWaiverCategory??null,
                fwc: item.feeWaiverCategoryVal?.get('name')??null,
                rgi: item.religion,
                rg: item.religionVal?.get('name'),
                cti: item.caste,
                ct: item.casteVal?.get('name'),
                shi: item.house,
                sh: item.houseVal?.get('name'),
                cai: item.category,
                ca: item.categoryVal?.get('name'),
                gn: guardianNames,
                gp: parentDataVal?.get('phoneNumber'),
                sib: sib,
                im: await getFileUrl(item.id, 'STUDENT_IMAGE'),
                od: orgData.settings??{}
            }
            break;
    }
    return result;
}

exports.importStudents = async (req, res) => {
    try {
        // Get academic data
        const academicData = await Academics.findOne({
            isActive: true,
            deletedDate: null,
            orgId: req.user.orgId
        })
            .select('_id id')
            .sort({ createdDate: -1 });

        const reader = require('xlsx');
        const title = req.query.t;

        let data = [];

        // Wrap videoUpload in a Promise
        await new Promise((resolve, reject) => {
            videoUpload(req, res, async (error) => {
                if (error) return reject(error);

                try {
                    const file = reader.readFile(req.file.path);
                    const sheetName = file.SheetNames[0];
                    const worksheet = file.Sheets[sheetName];
                    const jsonData = reader.utils.sheet_to_json(worksheet, { header: 1 });
                    const headers = jsonData[0] || [];
                    const nonEmptyCount = headers.filter(header => header.trim()).length;

                    if (nonEmptyCount !== 56) {
                        const countHead = 56 - nonEmptyCount;
                        // Send response and stop further execution
                        return res.status(RESPONSE_CODES.OK).json(createErrorResp("TitleMissing", `Wrong data format in Excel, missing ${countHead} field(s).`));
                    }

                    const sheets = file.SheetNames;
                    for (let i = 0; i < sheets.length; i++) {
                        const temp = reader.utils.sheet_to_json(file.Sheets[sheets[i]]);
                        temp.forEach(row => data.push(row));
                    }

                    // Remove spaces from keys and values
                    data = data.map(item => {
                        const trimmedItem = {};
                        for (const [key, value] of Object.entries(item)) {
                            const trimmedKey = key.trim();
                            trimmedItem[trimmedKey] = typeof value === 'string' ? value.trim() : value;
                        }
                        return {
                            ...trimmedItem,
                            isImported: false,
                            id: getUuid()
                        };
                    });

                    // Delete the file after processing
                    fs.unlinkSync(req.file.path);
                    resolve();
                } catch (err) {
                    reject(err);
                }
            });
        });

        // SAVE TO IMPORT TABLE
        const importReq = new Import({
            id: getUuid(),
            orgId: req.user.orgId,
            title,
            academicId: academicData ? academicData.id : null,
            academic: academicData ? academicData._id : null,
            reference: 'students',
            importedCount: 0,
            createdBy: req.user.id,
            createdDate: moment(new Date()).tz(process.env.TZ).format('YYYY-MM-DD HH:mm:ss'),
            isActive: true
        });

        const savedData = await importReq.save();
        await Import.findOneAndUpdate(
            { id: savedData.id },
            { $set: { item: data, itemCount: data.length } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        // Send final success response
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            i: savedData.id,
            d: data
        }));
    } catch (exception) {
        logger.error(exception);
        if (!res.headersSent) {
            res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("DataNotRetrieved", exception.message));
        }
    }
};

exports.importedFiles = async (req, res) => {
    try {

        let limit = 0, skip = 0, query = { deletedDate: null, orgId : req.user.orgId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const fields = 'id reference createdDate title createdBy itemCount importedCount';
        const order = { createdDate: -1 };
        const list = await Import.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Import.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            const createdById = list[i].createdBy;
            const createdByUser = await User.findOne({ id : createdById }).select('firstName lastName');
            const createdBy = [createdByUser?.firstName, createdByUser?.lastName].filter(Boolean).join(' ');
            result.push({
                i : list[i].id,
                r : list[i].reference,
                cd : list[i].createdDate,
                t : list[i].title??null,
                tc : list[i].itemCount??null,
                ic : list[i].importedCount??null,
                cb : createdBy
            })
        }

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.viewImport = async (req, res) => {
    try {

        const fields = 'id reference createdDate title createdBy status itemCount importedCount';
        const query = { deletedDate : null, id : req.params.id };
        const item = await Import.findOne(query).select(fields);
        const createdById = item.createdBy;
        const createdByUser = await User.findOne({id: createdById}).select('firstName lastName');
        const createdBy = [createdByUser?.firstName, createdByUser?.lastName].filter(Boolean).join(' ');
        const result = {
            i: item.id,
            r: item.reference,
            cd: item.createdDate,
            t: item.title ?? null,
            tc: item.itemCount ?? null,
            s: item.status ?? null,
            ic: item.importedCount ?? null,
            cb: createdBy
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.importingStudents = async (req, res) => {
    try {
        const { id } = req.params;
        let { isImported } = req.query;

        let query = { id, deletedDate: null };

        if (isImported === 'true') {
            query.item = { $elemMatch: { isImported: true } };
        } else {
            query.item = { $elemMatch: { isImported: false } };
        }

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const fields = 'id item';
        const list = await Import.findOne(query).select(fields).exec();

        let result = [];
        if (list) {
            if (isImported === 'true' && list?.item) {
                result = list.item.filter(item => item.isImported === true);
            } else {
                result = list.item.filter(item => item.isImported === false);
            }
        }

        const totalItems = result.length;

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
};

exports.saveImportItem = async (req, res) => {
    try {

        const item = req.body.data;
        const id = req.body.data.id;
        const importId = req.body.importId;

        const importData = await Import.findOne({ deletedDate : null, id : importId, 'item.id' : id }).select('_id id item').sort({'createdDate' : -1});
        let existItem = importData.item;
        if (importData) {
            const itemIndex = importData.item.findIndex(i => i.id === id);
            if (itemIndex > -1) {
                existItem.splice(itemIndex, 1);
                existItem.push(item);
            }
        }
        console.log('Item found:', existItem);

        await Import.findOneAndUpdate({id: importId}, {$set: { item : existItem }}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Item has been updated successfully",
            i: id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewClass", exception.message));
    }

}

const findOrCreateClass = async (className, academicData, orgId, userId) => {
    let classData = await Class.findOne({ name: className, deletedDate: null, academicId: academicData.id, orgId }).select('id');
    if (!classData) {
        const classReq = new Class({
            id: getUuid(),
            orgId,
            academicId: academicData.id,
            academic: academicData._id,
            name: className,
            isActive: true,
            minAttendance: 1,
            totalWorkingDays: 1,
            syllabus: 'Syllabus',
            deletedDate: null,
            createdBy: userId,
            createdDate: new Date()
        });
        classData = await classReq.save();
    }
    return classData;
};

const findOrCreateDivision = async (divName, classData, academicData, orgId, userId) => {
    let divData = await Division.findOne({ classId: classData.id, name: divName, deletedDate: null, orgId }).select('id');
    if (!divData) {
        const divisionReq = new Division({
            id: getUuid(),
            orgId,
            classId: classData.id,
            class: classData._id,
            name: divName,
            maxNumberStudents: 1,
            isActive: true,
            deletedDate: null,
            createdBy: userId,
            createdDate: new Date()
        });
        divData = await divisionReq.save();
    }
    return divData;
};

const findOrCreateParent = async (student, userId) => {

    let phone = student.parentPhoneNumber;
    if (phone.length !== 14) {
        phone = '+91-'+phone;
    }
    phone = await formatPhoneNumber(phone);
    let parentUser = await User.findOne({ phoneNumber: phone, deletedDate: null }).select('id');
    const parentData = {
        firstName: student.guardianName,
        phoneNumber: phone
    };
    if (!parentUser) {
        parentData.id = getUuid();
        parentData.roles = 'USER';
        parentUser = new User(parentData);
        parentUser = await parentUser.save();
    } else {
        parentUser = await User.findOneAndUpdate({ id: parentUser.id }, { $set: parentData }, { new: true, useFindAndModify: false }).exec();
    }
    return parentUser;
};

const updateOrganizationMemberLink = async (parentUserData, orgId, userId) => {
    let orgMemLink = await OrganizationMemberLink.findOne({
        orgId,
        user: parentUserData._id,
        deletedDate: null
    }).select('id role');

    if (!orgMemLink) {
        const orgMemLinkData = new OrganizationMemberLink({
            id: getUuid(),
            orgId,
            user: parentUserData._id,
            uId: makeid(6),
            role: 'PARENT',
            status: 'ACTIVE',
            createdBy: userId,
            createdDate: new Date(),
            deletedDate: null
        });
        await orgMemLinkData.save();
    } else {
        const roles = orgMemLink.role;
        if (roles.indexOf('PARENT') === -1) {
            roles.push('PARENT');
            await OrganizationMemberLink.findOneAndUpdate({ id: orgMemLink.id }, { $set: { role: roles } }, { new: true, useFindAndModify: false }).exec();
        }
    }
};

const updateImportItem = (student, existItem) => {
    const index = existItem.findIndex(j => j.id === student.id);
    if (index >= 0) {
        existItem.splice(index, 1);
    }
    student.isImported = true;
    existItem.push(student);
};


exports.updateImportStudents = async (req, res) => {
    try {

        let data = [];

        // Assuming `videoUpload` is a middleware function that uploads the file
        videoUpload(req, res, async (error) => {
            if (error) {
                return res.status(500).json({ message: "File upload failed", error });
            }

            const file = reader.readFile(req.file.path);
            const sheets = file.SheetNames;

            // Parse all sheets
            for (let i = 0; i < sheets.length; i++) {
                const sheetData = reader.utils.sheet_to_json(file.Sheets[sheets[i]]);
                data = [...data, ...sheetData];
            }

            // Remove spaces from keys and values
            data = data.map(item => {
                const trimmedItem = {};
                for (const [key, value] of Object.entries(item)) {
                    const trimmedKey = key.trim();
                    trimmedItem[trimmedKey] = typeof value === 'string' ? value.trim() : value;
                }
                return trimmedItem;
            });

            // Process each student data
            await Promise.all(data.map(async (item) => {
                const uniqueId = item.uniqueId;
                if (!uniqueId) {
                    logger.debug("Missing uniqueId for a student record", item);
                    return; // Skip processing if no uniqueId
                }

                let parentUserData = {};
                const parentPhoneNumber = item.parentPhoneNumber;
                if (parentPhoneNumber) {
                    parentUserData = await findOrCreateParent(item, req.user.id);
                    await updateOrganizationMemberLink(parentUserData, req.user.orgId, req.user.id);
                }

                const region = item.religion;
                let religionData = {};
                if (region) {
                    religionData = await Religion.findOne({ orgId : req.user.orgId, name : region, deletedDate : null }).select('id _id');
                }
                const caste = item.caste;
                let casteData = {};
                if (caste) {
                    casteData = await Caste.findOne({ orgId : req.user.orgId, name : caste, deletedDate : null }).select('id _id');
                }
                const house = item.house;
                let houseData = {};
                if (house) {
                    houseData = await House.findOne({ orgId : req.user.orgId, name : house, deletedDate : null }).select('id _id');
                }
                const category = item.category;
                let categoryData = {};
                if (category) {
                    categoryData = await Category.findOne({ orgId : req.user.orgId, name : category, deletedDate : null }).select('id _id');
                }
                const updatedData = {
                    dob: item.dob,
                    dobDate: typeof item.dob === 'string' ? item.dob.substr(5, 5) : null, // Safely handle non-string values                    joiningDate: item.joiningDate,
                    regNo: item.regNo,
                    firstName: item.firstName,
                    middleName: item.middleName,
                    lastName: item.lastName,
                    gender: item.gender,
                    blood: item.blood,
                    birthPlace: item.birthPlace,
                    nationality: item.nationality,
                    motherTongue: item.motherTongue,
                    religion: religionData?.id,
                    religionVal: religionData?._id,
                    caste: casteData?.id,
                    casteVal: casteData?._id,
                    house: houseData?.id,
                    houseVal: houseData?._id,
                    category: categoryData?.id,
                    categoryVal: categoryData?._id,
                    aadhar: item.aadhar,
                    guardianName: item.guardianName,
                    guardianPhone: item.guardianPhone,
                    country: item.country,
                    state: item.state,
                    city: item.city,
                    pin: item.pin,
                    phone: item.phone,
                    mobile: item.mobile,
                    email: item.email,
                    presentAddress: item.presentAddress,
                    permanentAddress: item.permanentAddress,
                    prevSchoolAddress: item.prevSchoolAddress,
                    prevSchoolName: item.prevSchoolName,
                    allergicHistory: item.allergicHistory,
                    clinicalHistory: item.clinicalHistory,
                    identificationMark: item.identificationMark,
                    height: item.height,
                    weight: item.weight,
                    complexion: item.complexion,
                    motherJob: item.motherJob,
                    motherMobile: item.motherMobile,
                    motherName: item.motherName,
                    fatherJob: item.fatherJob,
                    fatherMobile: item.fatherMobile,
                    fatherName: item.fatherName,
                    qualification: item.qualification,
                    relation: item.relation,
                    emerContactName: item.emerContactName,
                    emerContactNumber: item.emerContactNumber,
                    ...(parentPhoneNumber && {
                        parentId: parentUserData.id,
                        parent: parentUserData._id
                    })
                };

                await Student.findOneAndUpdate(
                    { uniqueId: uniqueId },
                    { $set: updatedData },
                    {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }
                );
            }));

            // DELETE THE FILE after processing
            fs.unlinkSync(req.file.path);
            return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({m: "File processed successfully"}));
        });

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("DataNotRetrieved", exception.message));
    }
}

exports.promoteStudents = async (req, res) => {
    try {

        const fromClass = req.body.fc;
        const fromDivision = req.body.fd;
        const academicYearId = req.body.ai;
        const studentIds = req.body.sid.split(',');
        const toClass = req.body.tc;
        const toDivision = req.body.td;
        const classData = await Class.findOne({ id : toClass }).select('id _id');
        const divData = await Division.findOne({ id : toDivision }).select('id _id studentCount');
        const orgId = req.user.orgId;

        //TAKE LATEST ACADEMIC YEAR ID
        //const academicData = await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('_id id').sort({'createdDate' : -1});
        const academicData = await Academics.findOne({ id : academicYearId }).select('_id id').sort({'createdDate' : -1});
        for (let i = 0; i < studentIds.length; i++) {
            const student = await Student.findOne({ id : studentIds[i] }).select('id _id');
            //SAVE TO STUDENT CLASS LINK
            const studentClassLink = {
                id: getUuid(),
                orgId: req.user.orgId,
                student: student._id,
                studentId: student.id,
                academicId: academicData.id,
                class: classData._id,
                classId: classData.id,
                division: divData?._id,
                divisionId: divData?.id,
                academicYear: academicData._id,
                isActive: true,
                deletedDate: null,
                createdBy: req.user.id,
                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
            };
            const studentClsLink = new StudentClassLink(studentClassLink).save();

            //UPDATE STUDENT DATA
            await Student.findOneAndUpdate({id: student.id}, {$set: {
                classId: classData.id,
                    class : classData._id,
                    division : divData._id,
                    divisionId : divData.id,
                    academicYear : academicData._id,
                    academicYearId : academicData.id,
                    studentClassLink : studentClsLink._id,
                    studentClassLinkId : studentClsLink.id }}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();

            //UPDATE TO DIVISION'S STUDENT COUNT TO SELECTED STUDENT'S COUNT
            await Division.findOneAndUpdate({id: divData.id}, {$set: {studentCount: studentIds.length}}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec()
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Student has been promoted successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToPromote", exception.message));
    }

}
exports.shuffleStudents = async (req, res) => {
    try {

        const { fc: fromClass, fd: fromDivision, sid: studentIds, tc: toClass, td: toDivision } = req.body;
        const studentIdArray = studentIds.split(',');
        const fromClassData = await Class.findOne({ id: fromClass }).select('id _id');
        const classData = await Class.findOne({ id: toClass }).select('id _id');
        const fromDivData = await Division.findOne({ id: fromDivision }).select('id _id studentCount');
        const divData = await Division.findOne({ id: toDivision }).select('id _id studentCount');
        const orgId = req.user.orgId;

        // Get academic data based on academicYearId
        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('_id id').sort({'createdDate' : -1});

        // Prepare bulk operations for student updates
        const studentClassLinkUpdates = [];
        const studentUpdates = [];

        for (let studentId of studentIdArray) {
            const student = await Student.findOne({ id: studentId }).select('id _id');

            // Prepare student class link update operation
            studentClassLinkUpdates.push({
                updateOne: {
                    filter: { classId: fromClassData.id, divisionId: fromDivData.id, academicId: academicData.id },
                    update: {
                        $set: {
                            classId: classData.id,
                            class: classData._id,
                            division: divData._id,
                            divisionId: divData.id
                        }
                    },
                    upsert: false
                }
            });

            // Prepare student update operation
            studentUpdates.push({
                updateOne: {
                    filter: { id: studentId },
                    update: {
                        $set: {
                            classId: classData.id,
                            class: classData._id,
                            division: divData._id,
                            divisionId: divData.id
                        }
                    },
                    upsert: false
                }
            });
        }

        // Execute bulk write operations
        await StudentClassLink.bulkWrite(studentClassLinkUpdates, { useFindAndModify: false });
        await Student.bulkWrite(studentUpdates, { useFindAndModify: false });

        // Update division student counts
        await Division.findOneAndUpdate(
            { id: divData.id },
            { $set: { studentCount: divData.studentCount + studentIdArray.length } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        let studentCount = 0;
        if (studentIdArray.length < fromDivData.studentCount) {
            studentCount = parseInt(fromDivData.studentCount) - parseInt(studentIdArray.length);
        }
        await Division.findOneAndUpdate(
            { id: fromDivData.id },
            { $set: { studentCount: studentCount } },
            { new: true, upsert: false, useFindAndModify: false }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Students have been shuffled successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToShuffle", exception.message));
    }
}

exports.saveImportStudents = async (req, res) => {
    try {
        const dataVal = req.body.data;
        const idArr = dataVal.split(',');
        const id = req.body.id;
        const orgId = req.user.orgId;

        // Check for existing import data
        const existData = await Import.findOne({ id, 'item.id': { '$in': idArr } }).select('item importedCount').exec();
        if (!existData) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("DataNotFound", "No existing data found for the provided ID."));
        }

        let existItem = existData.item;
        const academicData = await Academics.findOne({ deletedDate: null, orgId, isActive: true }).select('_id id').sort({ 'createdDate': -1 });
        if (!academicData) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("AcademicDataNotFound", "No academic data found for the organization."));
        }


        //update import status to Importing if no data imported - process starting time
        await Import.findOneAndUpdate(
            {id : id },
            {$set: {status: 'Importing'}},
            {new: true, useFindAndModify: false}
        );
        await importStudent(id, idArr, orgId, existItem, academicData, req.user.id);

        // Respond with success message
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({ message: "Import process started successfully." }));

    } catch (exception) {
        logger.error(exception);
        // Make sure to send a valid response code here
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToImport", exception.message));
    }
};


function sumDueAmount(feeTerms) {
    const currentDate = new Date();

    // Filter terms with dueDate less than currentDate and isPaid = false
    const filteredTerms = feeTerms.filter(term => {
        return new Date(term.dd) < currentDate && term.ip === false;
    });

    // Calculate the sum of `a` (due amount)
    const totalDueAmount = filteredTerms.reduce((sum, term) => {
        return sum + parseFloat(term.a); // Use the `a` key for amount
    }, 0);

    return {
        totalDueAmount: totalDueAmount,
        filteredTermsCount: filteredTerms.length // Changed key to be more descriptive
    };
}

function countUnpaidTerms(feeTerms) {
    // Filter terms where isPaid (ip) is false
    const unpaidTerms = feeTerms.filter(term => term.ip === false);

    // Return the count of unpaid terms
    return unpaidTerms.length;
}

exports.withdrawStudent = async (req, res) => {
    try {

        const studentId = req.params.id;
        const fields = 'id feeWaiverCategory';
        const result = await Student.findOne({ id : studentId, deletedDate : null }).select(fields).
        populate('feeWaiverCategoryVal', 'id name').
        populate('categoryVal', 'id name');
        //GET DUE AMOUNT
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        let query = { academicId: academicId, orgId: req.user.orgId, studentId : studentId, deletedDate: null };
        const order = { createdDate: -1 };

        let totalAmount = 0;
        const list = await FeeCollection.find(query)
            .select('id feeTerm amount discount subFeeCategoryId createdDate')
            .populate('subFeeCategory')
            .populate('feeWaiverCategory')
            .sort(order)
            .exec();

        const feeWaiverVal = result.feeWaiverCategory;

        const dueSum = await getDueSum(list, feeWaiverVal);

        if (dueSum) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("PayDueAmount", "Please pay the due amount and try again."));
        }
        const userId = req.user.id;
        const userData = await User.findOne({ id : userId }).select('_id');
        const note = req.body.n;
        const dataToUpdate = {
            isWithdraw: true,
            isActive: false,
            withdrawBy: userData._id,
            withdrawDate: new Date(),
            withdrawNote: note
        }
        const updatedItem = await Student.findOneAndUpdate({ id: studentId }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            //GET PARENT DATA AND CHECK WHETHER THE PARENT HAS ANY OTHER CHILDREN. IF NOT, DISABLE THE PARENT
            const parentId = updatedItem.parentId;
            const otherStudent = await Student.countDocuments({ parentId : parentId, deletedDate : null, isWithdraw : {'$ne' : true }/*, isActive : true */});

            if (!otherStudent) {
                await User.findOneAndUpdate({ id: parentId }, { $set: { isActive: false } }, { new: true, upsert: false, useFindAndModify: false }).exec()
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Student withdraw process completed successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Student does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

async function getDueSum(list, feeWaiverVal)
{
    let resultArr = [];
    let dueAmount = 0;
    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
        const feeWaiver = await FeeWaiver.findOne({
            subFeeCategoryId: item.subFeeCategoryId,
            category: feeWaiverVal,
            deletedDate: null
        });

        const feeTerm = item.feeTerm;
        let feeTerms = [];
        for (let p = 0; p < feeTerm.length; p++) {
            feeTerms.push({
                i: feeTerm[p].id,
                ti: feeTerm[p].termId,
                dd: feeTerm[p].dueDate,
                a: feeTerm[p].amount ?? 0,
                ip: feeTerm[p].isPaid ?? false,
                dia: feeTerm[p].discountAmount ?? 0,
                ifp: feeTerm[p].isFinePaid ?? false,
                fa: feeTerm[p].fineAmount ?? 0,
                pa: parseFloat(feeTerm[p].paidAmount ?? 0) - parseFloat(feeTerm[p].discountAmount ?? 0)
            })
        }
        let dueAmountObj = await sumDueAmount(feeTerms);
        let dueAmountCount = dueAmountObj?.filteredTermsCount;

//GET SUB FEE CATEGORY
        const subFeeCategoryDataVal = item.subFeeCategory;
        let singleAmount = parseFloat(subFeeCategoryDataVal.get('amount'));

        let fineAmountValue = 0;
        if (subFeeCategoryDataVal) {
            if (feeWaiver) {
                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                const exemptionDeduction = feeWaiver.get('exemptionDeduction') ?? '';
                if (exemptionDeduction) {
                    if (exemptionDeduction !== 'Exemption') {
                        const deductionType = feeWaiver.get('deductionType');
                        const deductionAmount = feeWaiver.get('deductionAmount');
                        if (deductionType === 'Amount') {
                            singleAmount = singleAmount - parseFloat(deductionAmount);
                        } else {
                            const deductionAmountVal = singleAmount * deductionAmount / 100;
                            singleAmount = singleAmount - parseFloat(deductionAmountVal);
                        }
                    } else {

                    }
                }
            }
            const dt = new Date();
            let year = dt.getFullYear();
            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
            let day = ("0" + dt.getDate()).slice(-2);
            const todayDate = year + '-' + month + '-' + day;
            const singleDueAmount = parseInt(dueAmountCount) * singleAmount;
            const filteredTerms = feeTerms.filter(term => {
                return term.dd < todayDate && term.ip === false && term.pa > 0;
            });
            let partialPayment = 0;
            if (filteredTerms) {
                partialPayment = filteredTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            }
            dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
            // Filter data where dueDate is greater than today and isPaid is false
            const dueFeeDates = feeTerms.filter(item => {
                return item.dd < todayDate && item.ip === false && item.ifp !== true;
            });

//GET FINE FROM SUB FEE CATEGORY
            const subFeeCategoryData = await FeeCategory.findOne({
                id: item.subFeeCategoryId,
                isFineAdded: true,
                deletedDate: null
            })
                .select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
            if (subFeeCategoryData) {
                const type = subFeeCategoryData.type;
                const fineAmount = subFeeCategoryData.fineAmount;
                const fineType = subFeeCategoryData.fineType;
                const fineIncrementIn = subFeeCategoryData.fineIncrementIn;
                const days = subFeeCategoryData.days;
                const maxFineAmount = subFeeCategoryData.maxFineAmount;

                let totalMonthVal = 0;
                if (fineType === 'Incremental') {
                    for (let j = 0; j < feeTerms.length; j++) {
                        feeTerms[j]['ta'] = parseFloat(singleAmount) ?? feeTerms[j].a;
                        feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa'] ?? 0) + parseFloat(feeTerms[j]['dia'] ?? 0));
                        const isFinePaid = feeTerms[j].ifp;
                        const today = new Date(todayDate);
                        const perTerm = feeTerms[j].a;
                        const perTermFine = fineAmount * perTerm / 100;
                        const dueDate = new Date(feeTerms[j].dd);
                        const yearDiff = today.getFullYear() - dueDate.getFullYear();
                        const monthDiff = today.getMonth() - dueDate.getMonth();
                        //const totalMonths = yearDiff * 12 + monthDiff + 1;
                        const totalMonths = yearDiff * 12 + monthDiff;
                        totalMonthVal = totalMonths + totalMonthVal;
                        if (fineIncrementIn === 'Monthly') {
                            if (new Date(dueDate) < new Date(todayDate) && isFinePaid !== true) {
                                if (type === 'Amount') {
                                    //fineAmountValue = totalMonthVal * fineAmount;
                                    fineAmountValue = totalMonths * fineAmount;
                                    feeTerms[j]['f'] = parseFloat(fineAmountValue);
                                } else {
                                    //fineAmountValue = totalMonthVal * perTermFine;
                                    fineAmountValue = totalMonths * perTermFine;
                                    feeTerms[j]['f'] = parseFloat(fineAmountValue);
                                }
                            }
                        } else {
                            const dueDate = new Date(feeTerms[j].dd);
                            const todayDate = new Date(today);
                            const diffInTime = todayDate - dueDate;
                            const diffInDays = Math.floor(diffInTime / (1000 * 60 * 60 * 24));
                            let interval = parseInt(diffInDays) / parseInt(days) + 1;
                            interval = parseInt(interval);
                            if (new Date(dueDate) < new Date(todayDate) && isFinePaid !== true) {
                                if (type === 'Amount') {
                                    let fineTotal = interval * fineAmount;
                                    if (fineTotal > maxFineAmount) {
                                        fineTotal = maxFineAmount;
                                    }
                                    feeTerms[j]['f'] = parseFloat(fineTotal);
                                    fineAmountValue = parseFloat(fineAmountValue) + parseFloat(fineTotal);
                                } else {
                                    let fineTotal = interval * perTermFine;
                                    if (fineTotal > maxFineAmount) {
                                        fineTotal = maxFineAmount;
                                    }
                                    feeTerms[j]['f'] = parseFloat(fineTotal);
                                    fineAmountValue = parseFloat(fineAmountValue) + parseFloat(fineTotal);
                                }
                            }
                        }
                    }
                } else {
                    for (let j = 0; j < feeTerms.length; j++) {
                        feeTerms[j]['ta'] = parseFloat(singleAmount) ?? feeTerms[j].a;
                        feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa'] ?? 0) + parseFloat(feeTerms[j]['dia'] ?? 0));
                        const isFinePaid = feeTerms[j].ifp;
                        const today = new Date(todayDate);
                        const perTerm = feeTerms[j].a;
                        const perTermFine = fineAmount * perTerm / 100;
                        const dueDate = new Date(feeTerms[j].dd);
                        const yearDiff = today.getFullYear() - dueDate.getFullYear();
                        const monthDiff = today.getMonth() - dueDate.getMonth();
                        const totalMonths = yearDiff * 12 + monthDiff + 1;
                        totalMonthVal = totalMonths + totalMonthVal;
                        if (new Date(dueDate) < new Date(todayDate) && isFinePaid !== true) {
                            if (type === 'Amount') {
                                feeTerms[j]['f'] = parseFloat(fineAmount);
                                fineAmountValue = dueFeeDates.length * fineAmount;
                            } else {
                                feeTerms[j]['f'] = parseFloat(perTermFine);
                                fineAmountValue = dueFeeDates.length * perTermFine;
                            }
                        }
                    }
                }
            } else {
                for (let j = 0; j < feeTerms.length; j++) {
                    feeTerms[j]['ta'] = parseFloat(singleAmount) ?? feeTerms[j].a;
                    feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa'] ?? 0) + parseFloat(feeTerms[j]['dia'] ?? 0));
                }
            }
        }
        resultArr.push({
            da: dueAmount
        })
    }

    const dueSum = resultArr.reduce((sum, item) => sum + item.da, 0);
    return dueSum;
}
