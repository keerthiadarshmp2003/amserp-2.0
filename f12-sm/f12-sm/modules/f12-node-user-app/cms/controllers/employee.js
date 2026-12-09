
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const { Logger } = require('../../utils/logger');
const { getUuid } = require('../../utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);
const User = require("../../models/User");
const OrganizationMemberLink = require("../../../f12-node-organization-app/models/OrganizationMemberLink");
const File = require("../../../../models/File");
const {formatPhoneNumber} = require("../../utils/token-util");
const {sendEmailToNewUser} = require("../../utils/notification-util");
const { getSignedGetUrl, getFileUrl } = require('../../utils/image-upload-service');
const {createPassword} = require("../../../../modules/f12-node-user-app/utils/database-util");
const Role = require("../../../f12-node-user-app/models/Role");

exports.addNew = async (req, res) => {
    try {

        const type = req.body.t;
        const employeeId = req.body.eid;
        const email = req.body.e;
        let password = req.body.p;
        let hashedPassword = '';
        if (!password) {
            password = Math.random().toString(36).slice(-6);
        }
        if (password) {
            hashedPassword = await createPassword(password);
        }
        let savedEmployee = {};
        switch (type) {
            case 'personal':
                const uniqueId = makeid(4);
                const itemReq = new User({
                    id: getUuid(),
                    firstName: req.body.fn,
                    lastName: req.body.ln,
                    phoneNumber: await formatPhoneNumber(req.body.pn),
                    email: email,
                    password: hashedPassword,
                    uniqueId: uniqueId,
                    roles: ['USER'],
                    isActive: true,
                    deletedDate: null,
                    createdBy: req.user.id,
                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                });
                //CHECK EMAIL IS EXIST
                if (email) {
                    if (await User.findOne({email: email, deletedDate: null}).select('id')) {
                        return res.status(RESPONSE_CODES.OK).json(createErrorResp("UserExist", "User is already exist, please try with other email"));
                    }
                }
                const userData = await itemReq.save();
                
                savedEmployee = await savePersonalDetails(req, userData);
                if (password) {
                    //SEND EMAIL
                    const userName = [userData.firstName, userData.lastName]
                        .filter(Boolean)
                        .join(' ');
                    let email = userData.email;
                    const bodyText = `Hello ${userName}, <br/>Your Password is : ` + password + `<br/>`;
                    const subject = 'Login Password';
                    await sendEmailToNewUser(email, subject, bodyText);
                }
                break;

            case 'work':
                savedEmployee = await saveWorkDetails(req);
                break;

            case 'hr':
                savedEmployee = await saveHRDetails(req);
                break;
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Employee has been created successfully"+password??'',
            i: savedEmployee?.id??employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewEmployee", exception.message));
    }

}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            const userQuery = { deletedDate : null };
            userQuery.$or = [{firstName: new RegExp(searchString, 'i')},
                {lastName: new RegExp(searchString, 'i')}];
            const userList = await User.find(userQuery).select('id').exec();
            const userIds = userList.map(item => item._id);
            query.user = {'$in': userIds};
        }

        const fields = 'id employeeId status';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await OrganizationMemberLink.find(query).select(fields).populate('user', 'id firstName lastName phoneNumber uniqueId').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await OrganizationMemberLink.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                ui: list[i].user.get('id'),
                u: list[i].user.get('uniqueId')??null,
                n: list[i].user.get('firstName'),
                m: list[i].user.get('phoneNumber')??'',
                s: list[i].status,
                r: list[i].role??[]
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.employeeDocList = async (req, res) => {
    try {

        const employeeId = req.params.id;

        let result = [];
        const employeeFiles = await File.find({ imageType: 'EMPLOYEE_DOCUMENT' , referenceId: employeeId, deletedDate : null });
        if (employeeFiles) {
            for (let i = 0; i < employeeFiles.length; i++) {
                const item = employeeFiles[i];
                const employeeDocUrl = await getSignedGetUrl(`${item.info?.get('name')}`, item.id);
                result.push({
                    id: item.id,
                    employeeDocUrl: employeeDocUrl,
                    'fileName': item.info?.get('name'),
                    contentType: item.info?.get('contentType'),
                });
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const type = req.body.t;
        const employeeId = req.params.id;
        const orgId = req.user.orgId;
        const employeeData = await OrganizationMemberLink.findOne({ id : employeeId, deletedDate : null }).select('id userId').populate('user', 'id');

        const user = await User.findOne({
            id : employeeData.user.get('id'), deletedDate : null }).
        select('id');

        let savedEmployee = {};
        switch (type) {
            case 'personal':
                const personalDetails = {
                    dob: req.body.dob,
                    gender: req.body.g,
                    blood: req.body.bg,
                    nationality: req.body.nl,
                    motherTongue: req.body.mt,
                    aadhar: req.body.ad,
                    lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                };
                savedEmployee = await OrganizationMemberLink.findOneAndUpdate({id: employeeId}, {$set: personalDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                //CHECK EMAIL IS EXIST
                if (req.body.e) {
                    if (await User.findOne({email: req.body.e, id : {'$ne' : user.id }, deletedDate: null}).select('id')) {
                        return res.status(RESPONSE_CODES.OK).json(createErrorResp("UserExist", "User is already exist, please try with other email"));
                    }
                }
                if (user) {
                    let password = req.body.p;
                    let hashedPassword = '';
                    if (!password) {
                        password = Math.random().toString(36).slice(-6);
                    }
                    if (password) {
                        hashedPassword = await createPassword(password);
                    }
                    const userName = [user.firstName, user.lastName]
                        .filter(Boolean)
                        .join(' ');
                    const userData = {
                        firstName: req.body.fn,
                        phoneNumber: await formatPhoneNumber(req.body.pn),
                        email: req.body.e,
                        password: hashedPassword,
                        lastName: req.body.ln
                    }
                    const user = await User.findOneAndUpdate({id: user.id}, {$set: userData}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                    if (password) {
                        //SEND EMAIL
                        let email = user.email;
                        const bodyText = `Hello ${userName}, <br/>Your Password is : ` + password + `<br/>`;
                        const subject = 'Login Password';
                        await sendEmailToNewUser(email, subject, bodyText);
                    }
                }

                break;

            case 'work':
                const workDetails = {
                    branch: req.body.b,
                    dateOfJoining: req.body.doj,
                    employeeId: req.body.ei,
                    isContactCompleted: true,
                    workMobile: req.body.wb,
                    workEmail: req.body.we,
                    department: req.body.d,
                    jobPosition: req.body.jp,
                    manager: req.body.m,
                    employmentStatus: req.body.es
                };
                await OrganizationMemberLink.findOneAndUpdate({id: employeeId}, {$set: workDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
                break;
            case 'hr':
                const hrDetails = {
                    federalTax: req.body.ft,
                    federalStatus: req.body.fs,
                    stateTax: req.body.st,
                    stateStatus: req.body.ss,
                    nextAppraisalDate: req.body.nad,
                    bonus: req.body.b,
                    lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                };
                savedEmployee = await OrganizationMemberLink.findOneAndUpdate({id: employeeId}, {$set: hrDetails}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();

                if (user) {
                    const userData = {
                        salary: req.body.s
                    }
                    await User.findOneAndUpdate({id: user.id}, {$set: userData}, {
                        new: true,
                        upsert: false,
                        useFindAndModify: false
                    }).exec();
                }
                break;

        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Employee has been created successfully",
            i: savedEmployee?.id??employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToUpdate", exception.message));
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
                    fields = 'id dob gender blood nationality motherTongue aadhar qualification experience skill';
                    item = await OrganizationMemberLink.findOne({ id : id, deletedDate : null }).select(fields).
                    populate('user', 'id firstName lastName uniqueId phoneNumber email');
                    result = await getEmployeeResult(type, item);

                    break;

                case 'work':
                    fields = 'id branch dateOfJoining employeeId workMobile workEmail department jobPosition manager employmentStatus';
                    item = await OrganizationMemberLink.findOne({ id : id, deletedDate : null }).populate('user', 'salary').select(fields);
                    result = await getEmployeeResult(type, item);
                    logger.debug(result);
                    break;

                case 'hr':
                    fields = 'id federalTax stateTax federalStatus stateStatus nextAppraisalDate bonus';
                    item = await OrganizationMemberLink.findOne({ id : id, deletedDate : null }).select(fields).populate(
                        'user', 'salary');
                    result = await getEmployeeResult(type, item);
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

exports.deleteItem = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await OrganizationMemberLink.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Employee deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Role does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

async function savePersonalDetails(req, userData)
{
    const roles = await Role.findOne({ reference : 'ADMIN', deletedDate : null }).select('id');
    const roleIds = roles?.id;
    const employeeData = new OrganizationMemberLink({
        id: getUuid(),
        orgId: req.user.orgId,
        userId: userData.id,
        user: userData._id,
        dob: req.body.dob,
        gender: req.body.g,
        blood: req.body.bg,
        nationality: req.body.nl,
        motherTongue: req.body.mt,
        aadhar: req.body.ad,
        role: ['ADMIN'],
        roleId: [roleIds],
        deletedDate: null,
        createdBy: req.user.id,
        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
    });
    return await employeeData.save();

}

async function saveWorkDetails(req) {
    const workDetails = {
        branch: req.body.b,
        dateOfJoining: req.body.doj,
        employeeId: req.body.ei,
        isContactCompleted: true,
        workMobile: req.body.wb,
        workEmail: req.body.we,
        department: req.body.d,
        jobPosition: req.body.jp,
        manager: req.body.m,
        employmentStatus: req.body.es
    };
    await OrganizationMemberLink.findOneAndUpdate({id: req.body.eid}, {$set: workDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();
}

async function saveHRDetails(req) {
    const workDetails = {
        federalTax: req.body.ft,
        federalStatus: req.body.fs,
        stateTax: req.body.st,
        stateStatus: req.body.ss,
        nextAppraisalDate: req.body.nad,
        bonus: req.body.b
    };
    const empData = await OrganizationMemberLink.findOneAndUpdate({id: req.body.eid}, {$set: workDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();

    await User.findOneAndUpdate({id: empData.userId}, {$set: workDetails}, {
        new: true,
        upsert: false,
        useFindAndModify: false
    }).exec();

}

async function getEmployeeResult(type, item) {

    let result = {};
    switch (type) {
        case 'personal':
            result = {
                i: item.id,
                ui: item.user.get('uniqueId'),
                fn: item.user.get('firstName'),
                ln: item.user.get('lastName'),
                pn: item.user.get('phoneNumber'),
                dob: item.dob,
                g: item.gender,
                bg: item.blood,
                e: item.email,
                nl: item.nationality,
                ad: item.aadhar,
                mt: item.motherTongue,
                q: item.qualification,
                e: item.experience,
                s: item.skill,
                im: await getFileUrl(item.id, 'EMPLOYEE_IMAGE')
            }
            break;

        case 'work':
            result = {
                i: item.id,
                b: item.branch,
                doj: item.dateOfJoining,
                ei: item.employeeId,
                wm: item.workMobile,
                we: item.workEmail,
                d: item.department,
                jp: item.jobPosition,
                m: item.manager,
                es: item.employmentStatus
            }
            break;
        case 'hr':
            result = {
                i: item.id,
                ft: item.federalTax,
                st: item.stateTax,
                fs: item.federalStatus,
                ss: item.stateStatus,
                nad: item.nextAppraisalDate,
                s: item.user.get('salary'),
                b: item.bonus
            }
            break;

    }
    return result;
}

function makeid(length) {
    let result = [];
    const characters = '123456789';
    const charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result.push(characters.charAt(Math.floor(Math.random() *
            charactersLength)));
    }
    return result.join('');
}

exports.addQualification = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const qualification = {
            id: getUuid(),
            course: req.body.c,
            institution: req.body.i,
            fromDate: req.body.fd,
            toDate: req.body.td
        };

// Retrieve the employee document and select only the qualification field
        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId }).select('qualification');
        let existQualification = employeeData.qualification ?? [];

// Push the new qualification directly into the existing qualifications array
        existQualification.push(qualification);

// Update the employee's qualification field with the modified array
        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { qualification: existQualification } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Qualification has been created successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }
}

exports.editQualification = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const qualificationId = req.params.qualificationId;
        const updatedQualification = {
            id: qualificationId,
            course: req.body.c,
            institution: req.body.i,
            fromDate: req.body.fd,
            toDate: req.body.td
        };

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'qualification.id' : qualificationId }).select('qualification');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existQualification = employeeData.qualification ?? [];

        const qualificationIndex = existQualification.findIndex(q => q.id === qualificationId);

        if (qualificationIndex !== -1) {
            // Update the existing qualification by index
            existQualification[qualificationIndex] = updatedQualification;
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { qualification: existQualification } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Qualification has been updated successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}

exports.deleteQualification = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const qualificationId = req.params.qualificationId;

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'qualification.id' : qualificationId }).select('qualification');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existQualification = employeeData.qualification ?? [];

        const qualificationIndex = existQualification.findIndex(q => q.id === qualificationId);

        if (qualificationIndex !== -1) {
            // Delete the existing qualification by index
            existQualification.splice(qualificationIndex, 1);
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { qualification: existQualification } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Qualification has been deleted successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}

exports.addExperience = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const experience = {
            id: getUuid(),
            name: req.body.n,
            position: req.body.p,
            fromDate: req.body.fd,
            toDate: req.body.td
        };

// Retrieve the employee document and select only the experience field
        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId }).select('experience');
        let existExperience = employeeData.experience ?? [];

// Push the new experience directly into the existing experiences array
        existExperience.push(experience);

// Update the employee's experience field with the modified array
        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { experience: existExperience } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Experience has been created successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }
}

exports.editExperience = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const experienceId = req.params.experienceId;
        const updatedExperience = {
            id: experienceId,
            name: req.body.n,
            position: req.body.p,
            fromDate: req.body.fd,
            toDate: req.body.td
        };

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'experience.id' : experienceId }).select('experience');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existExperience = employeeData.experience ?? [];

        const experienceIndex = existExperience.findIndex(q => q.id === experienceId);

        if (experienceIndex !== -1) {
            // Update the existing experience by index
            existExperience[experienceIndex] = updatedExperience;
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { experience: existExperience } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Experience has been updated successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}

exports.deleteExperience = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const experienceId = req.params.experienceId;

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'experience.id' : experienceId }).select('experience');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existExperience = employeeData.experience ?? [];

        const experienceIndex = existExperience.findIndex(q => q.id === experienceId);

        if (experienceIndex !== -1) {
            // Delete the existing experience by index
            existExperience.splice(experienceIndex, 1);
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { experience: existExperience } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Experience has been deleted successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}

exports.addSkill = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const skill = {
            id: getUuid(),
            name: req.body.n
        };

// Retrieve the employee document and select only the skill field
        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId }).select('skill');
        let existSkill = employeeData.skill ?? [];

// Push the new skill directly into the existing skills array
        existSkill.push(skill);

// Update the employee's skill field with the modified array
        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { skill: existSkill } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Skill has been created successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }
}

exports.editSkill = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const skillId = req.params.skillId;
        const updatedSkill = {
            id: skillId,
            name: req.body.n
        };

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'skill.id' : skillId }).select('skill');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existSkill = employeeData.skill ?? [];

        const skillIndex = existSkill.findIndex(q => q.id === skillId);

        if (skillIndex !== -1) {
            // Update the existing skill by index
            existSkill[skillIndex] = updatedSkill;
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { skill: existSkill } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Skill has been updated successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}

exports.deleteSkill = async (req, res) => {
    try {

        const employeeId = req.params.id;
        const skillId = req.params.skillId;

        const employeeData = await OrganizationMemberLink.findOne({ id: employeeId, 'skill.id' : skillId }).select('skill');

        if (!employeeData) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
        let existSkill = employeeData.skill ?? [];

        const skillIndex = existSkill.findIndex(q => q.id === skillId);

        if (skillIndex !== -1) {
            // Delete the existing skill by index
            existSkill.splice(skillIndex, 1);
        }

        await OrganizationMemberLink.findOneAndUpdate(
            { id: employeeId },
            { $set: { skill: existSkill } },
            {
                new: true,
                upsert: false,
                useFindAndModify: false
            }
        ).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Skill has been deleted successfully",
            i: employeeId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToEdit", exception.message));
    }
}
