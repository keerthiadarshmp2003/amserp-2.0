
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const Class = require('../../models/Class');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const User = require("../../modules/f12-node-user-app/models/User");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const Division = require("../../models/Division");
const Student = require("../../models/Student");
const StudentClassLink = require("../../models/StudentClassLink");
const Attendance = require("../../models/Attendance");
const FeeWaiverCategory = require("../../models/FeeWaiverCategory");
const Religion = require("../../models/Religion");
const Caste = require("../../models/Caste");
const House = require("../../models/House");
const { makeid } = require("../../modules/f12-node-organization-app/library/organization");
const {formatPhoneNumber} = require("../../modules/f12-node-user-app/utils/token-util");
const {getFileUrl} = require("../../modules/f12-node-user-app/utils/image-upload-service");
const {sendNotification, sendMessage} = require("../../modules/f12-node-user-app/utils/notification-util");
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const {getTemplate, mapWildcard} = require("../library/base");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const logger = new Logger(process.env.LOG_LEVEL);

exports.markAttendance = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const orgData = await Organization.findOne({ id : orgId }).select('name');
        let studentData = req.body.s;
        for (let i = 0; i < studentData.length; i++) {
            studentData[i].id = getUuid();
        }
        const attendanceReq = new Attendance({
            id: getUuid(),
            orgId: req.user.orgId,
            classId: req.body.ci,
            divisionId: req.body.di,
            item: studentData,
            dateVal: req.body.d,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        await attendanceReq.save();

        //SEND PUSH NOTIFICATION
        const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
        for (let i = 0;i < studentData.length; i++) {
            const ip = studentData[i].ip;
            if (ip === false) {
                let body = studentData[i].n + ' is absent from class on '+ req.body.d;
                let titleVal = 'Absent alert';
                //GET TEMPLATE
                const templateData = await getTemplate(orgId, 'absent');
                if (templateData) {
                    const wildcardValues = {
                        name: studentData[i].n,
                        date: req.body.d,
                        institutionName: orgData.name
                    };
                    body = await mapWildcard(templateData.description, wildcardValues);
                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                }
                sendNotification('ABSENCE_NOTIFICATION', studentData[i].si, userName, body, '', titleVal, req.body.ci, req.body.di);
            }
        }

        // Filter student data where ip === false
        const result = studentData
            .filter(item => item.ip === false); // Filter items where ip === false

        const templateData = await getTemplate(orgId, 'absent');
        let body = '';
        let titleVal = 'Absent alert';

        if (templateData) {
            // Use the template and map wildcards
            const wildcardValues = {
                name: '',
                date: req.body.d,
                institutionName: orgData.name
            };

            // Process the student data and map over the filtered result
            body = result.map(item => {
                wildcardValues.name = item.n;
                body = mapWildcard(templateData.description, wildcardValues);
                titleVal = mapWildcard(templateData.name, wildcardValues);

                return {
                    id: item.si,
                    studentName: item.n,
                    guardianName: item.gn,
                    guardianPhone: item.gm,
                    body: body,
                    title: titleVal
                };
            });
        }

// Extract the student IDs for campaign
        let studentIds = result.map(item => item.si);
        const campaignArr = {
            orgId: req.user.orgId,
            name: 'Absent',
            topic: 'Absent',
            type: 'sms',
            content: 'Hi, Absent',
            scheduledDate: req.body.d,
            time: '10:00AM',
            description: '10:00AM',
            totalCount: studentIds.length,
            item: result,
            createdBy: req.user.id
        };

// Save the campaign
        const savedCampaign = await createCampaign(campaignArr);
        await notifyGuardian(savedCampaign.id, studentIds, req.user.orgId, savedCampaign.item, req.user.id);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Attendance has been updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddAttendance", exception.message));
    }

}

exports.attendanceList = async (req, res) => {
    try {

        let limit = 0, skip = 0, query = { orgId : req.user.orgId, deletedDate : null };
        const classId = req.query.ci;
        const divId = req.query.di;
        const date = req.query.d;

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        query.classId = classId;
        query.divisionId = divId;
        let list = [];
        let result = [];
        let totalItems = 0;
        const studentAttendanceCount = await Attendance.countDocuments({ classId : classId, divisionId : divId, dateVal : date, deletedDate : null }).exec();
        let isAdded = false;
        if (studentAttendanceCount > 0) {
            isAdded = true;
            query.dateVal = date;
            list = await Attendance.findOne(query).select('id item').limit(limit).skip(skip);
            result = list?.item;
            totalItems = result.length;
        } else {
            query.isActive = true;
            list = await Student.find(query).select('id firstName middleName lastName regNo rollNo guardianName')
                .populate('parent', 'firstName phoneNumber')
                .limit(limit).skip(skip);
            for (let i = 0; i < list.length; i++) {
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
                const parentFirstName = list[i].parent?.get('firstName');
                const parentLastName = list[i].parent?.get('lastName');
                let parentName = parentFirstName;
                if (parentLastName) {
                    parentName = parentName + ' ' + parentLastName;
                }
                result.push({
                    si: list[i].id,
                    n: name,
                    rn: list[i].regNo,
                    ron: list[i].rollNo,
                    gn: parentName,
                    gm: list[i].parent?.get('phoneNumber'),
                    r: null,
                    il: false,
                    ip: true,
                    id: null
                })
            }
            totalItems = await Student.countDocuments(query).exec();
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems,
            ia: isAdded
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.attendances = async (req, res) => {
    try {

        let limit = 0, skip = 0, query = { orgId : req.user.orgId, deletedDate : null };
        const classId = req.query.ci;
        const divId = req.query.di;
        const fromDate = req.query.f;
        const toDate = req.query.t;

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        query.classId = classId;
        query.divisionId = divId;

        if (fromDate || toDate) {
            if (fromDate && toDate) {
                query.$and =  [{'dateVal': {'$gte': fromDate}}, {'dateVal': {'$lte': toDate}}]
            } else if(fromDate) {
                query.dateVal = { '$gte': fromDate };
            } else {
                query.dateVal =  {'$lte': toDate };
            }
        }
        const list = await Attendance.find(query).select('id item dateVal').sort({ 'dateVal' : 1 }).limit(limit).skip(skip);
        const totalItems = await Attendance.countDocuments(query).exec();
        let resArr = [];

        if (totalItems > 0) {
            for (let i = 0; i < list.length; i++) {
                const item = list[i].item;
                const dateVal = list[i].dateVal;
                const groupedItems = item.reduce((result, currentItem) => {
                    if (!result[dateVal]) {
                        result[dateVal] = [];
                    }
                    result[dateVal].push({
                       // d: dateVal.substr(8, 10),
                        i : currentItem.id,
                        n : currentItem.n,
                        ip : currentItem.ip,
                        il : currentItem.il,
                        r : currentItem.r
                    });
                    return result;
                }, {});
                resArr.push(groupedItems);
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resArr.flat(), {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.attendanceView = async (req, res) => {
    try {

        const id = req.params.id;
        const query = { orgId : req.user.orgId, deletedDate : null, 'item.id' : id };
        const item = await Attendance.findOne(query).select('id item dateVal');
        const filteredItem = item.item.filter(i => i.id === id);
        const result = {
            d: filteredItem
        };
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePost", exception.message));
    }
}

exports.editAttendance = async (req, res) => {
    try {

        const item = req.body;
        const id = req.params.id;
        const query = { orgId : req.user.orgId, deletedDate : null, 'item.id' : id };
        const itemVal = await Attendance.findOne(query).select('id item classId divisionId');
        const classId = itemVal.classId;
        const divisionId = itemVal.divisionId;
        const filteredItem = itemVal.item;

        const userData = await User.findOne({id: req.user.id}).select('firstName lastName');
        const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');

        for (const [key, value] of Object.entries(filteredItem)) {
            if (value.id === id) {
                filteredItem[key].r = item.r;
                filteredItem[key].il = item.il;
                filteredItem[key].ip = item.ip;

                if (item.ip === false) {
                    const body = `${filteredItem[key].n} is absent from class on ${classId}`;
                    // Send Push Notification
                    sendNotification('ABSENCE_NOTIFICATION', filteredItem[key].si, userName, body, '', body, classId, divisionId);
                    // Send WhatsApp Message
                    const whatsAppPhone = filteredItem[key].gm.slice(1);
                    await sendMessage(whatsAppPhone, body);
                }
            }
        }
        await Attendance.findOneAndUpdate(
            {
                'item.id': id
            },
            {
                $set: {
                    item: filteredItem
                }
            }
        );

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Attendance has been updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddAttendance", exception.message));
    }

}

exports.absenteesReport = async (req, res) => {
    try {

        let limit = 0, skip = 0, query = { orgId : req.user.orgId, deletedDate : null };
        const classId = req.query.ci;
        const divId = req.query.di;
        const fromDate = req.query.f;
        const toDate = req.query.t;
        const date = req.query.d;

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        query.classId = classId;
        query.divisionId = divId;

        if (fromDate || toDate) {
            if (fromDate && toDate) {
                query.$and =  [{'dateVal': {'$gte': fromDate}}, {'dateVal': {'$lte': toDate}}]
            } else if(fromDate) {
                query.dateVal = { '$gte': fromDate };
            } else {
                query.dateVal =  {'$lte': toDate };
            }
        }
        if (date) {
            query.dateVal = date;
        }
        let result = [];
        query.item = { $elemMatch : { ip : false } };
       // logger.debug(`: ${JSON.stringify(query, null, 4)}`)
        const list = await Attendance.find(query).select('id item').limit(limit).skip(skip);
        let item = list.map(item => item.item);
        item = item.flat();
        for (let i = 0; i < item.length; i++) {
            if (item[i].ip === false) {
                result.push(item[i]);
            }
        }
        const totalItems = result.length;

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result.flat(), {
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

        if (type) {
            switch (type) {
                case 'personal':
                    fields = 'id uniqueId regNo joiningDate rollNo firstName middleName lastName dob gender' +
                        'blood birthPlace nationality motherTongue feeWaiverCategory religion caste house category aadhar ' +
                        'birthCertificate';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).populate('class', 'name').populate('division', 'name').
                    populate('religionVal', 'name').
                    populate('casteVal', 'name').
                    populate('houseVal', 'name').
                    populate('feeWaiverCategoryVal', 'name');
                    result = await getStudentResult(type, item);
                    break;

                case 'contact':
                    fields = 'id country state city pin phone mobile email isSameAddress presentAddress permanentAddress';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'guardian':
                    fields = 'id relation';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields).populate(
                        'parent', 'firstName lastName education occupation income country' +
                        ' state city phoneNumber' +
                        ' mobile email address');
                    result = await getStudentResult(type, item);
                    break;

                case 'parents':
                    fields = 'id fatherName fatherMobile fatherJob motherName motherMobile motherJob';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'health':
                    fields = 'id complexion weight height identificationMark clinicalHistory allergicHistory' +
                        'emerContactName emerContactNumber';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;

                case 'previous':
                    fields = 'id prevSchoolName prevSchoolAddress qualification';
                    item = await Student.findOne({ id : id, deletedDate : null }).select(fields);
                    result = await getStudentResult(type, item);
                    break;
            }
        }
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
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
                    academicId : updatedItem.academicId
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
        //TAKE LATEST ACADEMIC YEAR ID
        const studentData = await Student.findOne({ id : studentId, deletedDate : null }).select('id classId divisionId gp').populate('parent', 'id');
        const parentUserArr = studentData.parent;
        const academicData = await Academics.findOne({ isActive : true, deletedDate : null, orgId : orgId }).select('_id id').sort({'createdDate' : -1});
        const classData = await Class.findOne({ deletedDate : null, id : classId }).select('_id id');
        const divData = await Division.findOne({ deletedDate : null, id : divId }).select('_id id');
        let savedStudent = {};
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

        switch (type) {
            case 'personal':
                const personalDetails = {
                    uniqueId: req.body.ui,
                    regNo: req.body.rn,
                    joiningDate: req.body.jd,
                    class: classData._id,
                    classId: classId,
                    division: divData._id,
                    divisionId: divId,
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
                    religionVal: religionData._id,
                    houseVal: houseData._id,
                    caste: req.body.ct,
                    casteVal: casteData._id,
                    house: req.body.h,
                    category: req.body.sc,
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
                    lastUpdatedBy: req.user.id,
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
                        division: divData._id,
                        divisionId: divData.id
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
                    isSameAddress: req.body.is,
                    permanentAddress: req.body.pma,
                    city: req.body.cy,
                    pin: req.body.p,
                    country: req.body.cn,
                    state: req.body.st,
                    phone: req.body.pn,
                    mobile: req.body.m,
                    email: req.body.e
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
                    relation: req.body.r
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
                if (studentData.gp !== req.body.gp) {
                    const phone = await formatPhoneNumber(req.body.gp);
                    const parentArr = await User.findOne({ phoneNumber: phone }).select('id');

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
                    classId : studentData.classId, divisionId : studentData.divisionId }).select('_id id');
                await Student.findOneAndUpdate({id: studentId},
                    {
                        $set:
                            {parent : parentUserData._id, studentClassLink: studentClassLinkArr._id, studentClassLinkId: studentClassLinkArr.id}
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
                    motherJob: req.body.pmj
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
                    allergicHistory: req.body.hen,
                    emerContactName: req.body.hen,
                    emerContactNumber: req.body.hec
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
                    divisionId : updatedItem.divisionId,
                    academicId : updatedItem.academicId
                }).select('id');
            await StudentClassLink.findOneAndUpdate({ id: studentClassLink.id }, { $set: dataToUpdate },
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

async function savePersonalDetails(req, classData, divData, academicData)
{
    const studentData = new Student({
        id: getUuid(),
        orgId: req.user.orgId,
        uniqueId: req.body.ui,
        regNo: req.body.rn,
        joiningDate: req.body.jd,
        class: classData._id,
        classId: classData.id,
        division: divData._id,
        divisionId: divData.id,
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
        religion: req.body.rg,
        caste: req.body.ct,
        house: req.body.h,
        category: req.body.sc,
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
        class: classData._id,
        classId: classData.id,
        division: divData._id,
        divisionId: divData.id,
        academicYear: academicData._id,
        academicYearId: academicData.id,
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
        permanentAddress: req.body.pma,
        city: req.body.cy,
        pin: req.body.p,
        country: req.body.cn,
        state: req.body.st,
        phone: req.body.pn,
        mobile: req.body.m,
        email: req.body.e
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: contactDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
}

async function saveGuardianData(req, studentId)
{
    const guardianDetails = {
        guardianName: req.body.gn,
        relation: req.body.r
    };
    await Student.findOneAndUpdate({id: studentId}, {$set: guardianDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
    const phone = await formatPhoneNumber(req.body.gp);
    const parentArr = await User.findOne({ phoneNumber: phone }).select('id');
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
        classId : studentArr.classId, divisionId : studentArr.divisionId }).select('_id id');
    await Student.findOneAndUpdate({id: studentId},
        {
            $set:
                {parent : parentUserData._id, studentClassLink: studentClassLinkArr._id, studentClassLinkId: studentClassLinkArr.id}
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
                c: item.class.get('name'),
                b: item.division?.get('name'),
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
                fwc: item.feeWaiverCategoryVal?.get('name'),
                rg: item.religionVal?.get('name'),
                ct: item.casteVal?.get('name'),
                sh: item.houseVal?.get('name'),
                ca: item.category,
                bc: item.birthCertificate
            }
            break;

        case 'contact':
            result = {
                i: item.id,
                im: await getFileUrl(item.id, 'STUDENT_IMAGE'),
                cn: item.country,
                st: item.state,
                cy: item.city,
                p: item.pin,
                pn: item.phone,
                m: item.mobile,
                e: item.email,
                pa: item.presentAddress,
                is: item.isSameAddress,
                pma: item.permanentAddress
            }
            break;
        case 'guardian':
            const parent = item.parent;
            const guarFirstName = parent.get('firstName');
            const guarLastName = parent.get('lastName');
            let guardian = guarFirstName;
            if (guarLastName) {
                guardian = guarFirstName + ' ' + guarLastName;
            }
            result = {
                i: item.id,
                gn: guardian,
                gr: item.relation,
                ge: parent.get('education'),
                go: parent.get('occupation'),
                gi: parent.get('income'),
                ga: parent.get('address'),
                gc: parent.get('city'),
                gcn: parent.get('country'),
                gs: parent.get('state'),
                gp: parent.get('phoneNumber'),
                gm: parent.get('mobile'),
                gem: parent.get('email')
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
                pmj: item.motherJob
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
                hec: item.emerContactNumber
            }
            break;

        case 'previous':
            result = {
                i: item.id,
                psn: item.prevSchoolName,
                psa: item.prevSchoolAddress,
                pq: item.qualification,
                mld: await getFileUrl(item.id, 'STUDENT_MARK_DOC'),
                bcd: await getFileUrl(item.id, 'STUDENT_BIRTH_CERTIFICATE'),
                tcd: await getFileUrl(item.id, 'STUDENT_TRANSFER_CERTIFICATE'),
                ccd: await getFileUrl(item.id, 'STUDENT_CASTE_CERTIFICATE'),
                mcd: await getFileUrl(item.id, 'STUDENT_MIGRATION_CERTIFICATE'),
                ad: await getFileUrl(item.id, 'STUDENT_AFFIDAVIT')
            }
            break;
    }
    return result;
}