
const {RESPONSE_CODES, createErrorResp} = require(".././../modules/f12-node-user-app/utils/response-util");
const {getUuid} = require(".././../modules/f12-node-user-app/utils/database-util");
const { Logger } = require('.././../modules/f12-node-user-app/utils/logger');
const { getJWTToken, generateToken, formatPhoneNumber } = require("../../modules/f12-node-user-app/utils/token-util");
const logger = new Logger(process.env.LOG_LEVEL);
const FeeWaiverCategory = require("../../models/FeeWaiverCategory");
const Import = require("../../models/Import");
const Religion = require("../../models/Religion");
const Caste = require("../../models/Caste");
const House = require("../../models/House");
const Category = require("../../models/Category");
const Student = require("../../models/Student");
const StudentClassLink = require("../../models/StudentClassLink");
const Class = require("../../models/Class");
const Division = require("../../models/Division");
const User = require("../../modules/f12-node-user-app/models/User");
const {makeid} = require("../../modules/f12-node-organization-app/library/organization");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");

const Queue = require('bull');
const hasRedis = Boolean(process.env.REDIS_ENDPOINT) && process.env.VERCEL !== '1';
const importQueue = hasRedis
    ? new Queue('importStudents', {
        redis: {
            host: process.env.REDIS_ENDPOINT,
            port: Number(process.env.REDIS_PORT) || 6379,
            ...(process.env.REDIS_PASSWORD ? { password: process.env.REDIS_PASSWORD } : {}),
        }
    })
    : null;
if (importQueue) {
    importQueue.on('error', (error) => {
        console.error('importQueue Redis error:', error.message);
    });
}
const BATCH_SIZE = 2;

async function importStudent(id, idArr, orgId, existItem, academicData, userId) {
    if (!importQueue) {
        console.warn('importQueue unavailable (no Redis configured in serverless mode)');
        return null;
    }
    try {
        for (let i = 0; i < idArr.length; i += BATCH_SIZE) {
            const batch = idArr.slice(i, i + BATCH_SIZE);

            // Add the batch to the queue
            const job = await importQueue.add({ id, batch, existItem, academicData, orgId, userId });
            console.log(`Job added: ${job.id}`);
        }
    } catch (exception) {
        console.error("Error adding job to queue:", exception);
        return null;
    }
}

// Background job processor
if (importQueue) {
importQueue.process(async (job) => {
    job.progress(42); // Update progress

    const { id, batch, existItem, academicData, orgId, userId } = job.data;
    let errors = [];
    let errorVal = [];
    let batchIdArr = [];

    //update import status to Importing if no data imported - process starting time
    const importData = await Import.findOne({ id : id, deletedDate : null }).select('importedCount');
    if (importData.importedCount !== 0) {
        await Import.findOneAndUpdate(
            { id },
            { $set: { status : 'Importing' } },
            { new: true, useFindAndModify: false }
        );
    }

    for (const id of batch) {
        try {
            const data = existItem.find(item => item.id === id);
            if (!data) continue;

            // Validation checks
            data.error = [];
            data.isError = false;

            if (!data.class || data.class === '') {
                data.error.push('Class is required');
                data.isError = true;
            }
            if (!data.dob || data.dob === '') {
                data.error.push('DOB is required');
                data.isError = true;
            }
            if (!data.gender || data.gender === '') {
                data.error.push('Gender is required');
                data.isError = true;
            }
            if (!data.blood || data.blood === '') {
                data.error.push('Blood type is required');
                data.isError = true;
            }
            if (!data.rollNo || data.rollNo === '') {
                data.error.push('Roll number is required');
                data.isError = true;
            }
            if (!data.aadhar || data.aadhar === '') {
                data.error.push('Aadhaar is required');
                data.isError = true;
            }

            if (data.isError) {
                errors.push({ id: data.id, error: data.error });
                updateImportItem(data, existItem, false);
                batchIdArr.push(data.id);
                continue;
            }

            // Proceed with saving and linking logic if no errors
            const classData = await findOrCreateClass(data.class, academicData, orgId, userId);
            const divData = data.division ? await findOrCreateDivision(data.division, classData, academicData, orgId, userId) : {};
            const feeWaiverCatData = await FeeWaiverCategory.findOne({
                name: data.feeWaiverCategory,
                deletedDate: null
            }).select('id _id');
            const religionData = await Religion.findOne({name: data.religion, deletedDate: null}).select('id _id');
            const casteData = await Caste.findOne({name: data.caste, deletedDate: null}).select('id _id');
            const houseData = await House.findOne({name: data.house, deletedDate: null}).select('id _id');
            const categoryData = await Category.findOne({name: data.category, deletedDate: null}).select('id _id');
            const parentUserData = await findOrCreateParent(data, userId);

            const studentData = prepareStudentData(data, classData, divData, parentUserData, academicData, orgId, userId, feeWaiverCatData, religionData, casteData, houseData, categoryData);
            const savedStudent = await new Student(studentData).save();
            const studentClassLinkData = prepareStudentClassLinkData(savedStudent, classData, divData, academicData, orgId, userId);
            const studentClassLink = await new StudentClassLink(studentClassLinkData).save();

            await updateStudentWithClassLink(savedStudent, studentClassLink);
            await updateOrganizationMemberLink(parentUserData, orgId, userId);

            data.isError = false;
            updateImportItem(data, existItem);
            batchIdArr.push(data.id);

        } catch (error) {
            errorVal.push({ id, error: error.message });
        }
    }

    if (errorVal.length) throw new Error('Some items failed to import');
    return { id, existItem, batchIdArr }; // Return necessary data on completion
});

// Event listener to run on job completion
importQueue.on('completed', async (job, result) => {
    try {
        const { id, existItem, batchIdArr } = result;

        const existData = await Import.findOne({ id }).select('item itemCount').exec();
        const existDataItem = existData.item;

        for (let i = 0 ; i < batchIdArr.length; i++) {
            const existItemVal = existItem.find(item => item.id === batchIdArr[i]);
            if (existItemVal) {
                const dbExistItemIndex = existDataItem.findIndex(j => j.id === batchIdArr[i]);
                if (existItemVal) {
                    existDataItem[dbExistItemIndex] = existItemVal;
                }
            }
        }
        const importedCountVal = existDataItem.filter(student => student.isImported).length;
        let dataToUpdate = {
            item: existDataItem, importedCount: importedCountVal
        }
        const itemCount = existData?.itemCount??0;
        if (importedCountVal === itemCount) {
            dataToUpdate['status'] = 'Completed'
        }
        await Import.findOneAndUpdate(
            { id },
            { $set:dataToUpdate },
            { new: true, useFindAndModify: false }
        );

        console.log(`Import job ${job.id} completed successfully.`);
    } catch (error) {
        console.error(`Error updating import document on completion: ${error.message}`);
    }
});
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

const prepareStudentData = (student, classData, divData, parentUserData, academicData, orgId, userId, feeWaiverCatData, religionData, casteData, houseData, categoryData) => ({
    id: getUuid(),
    orgId,
    parentId: parentUserData.id,
    parent: parentUserData._id,
    classId: classData.id,
    class: classData._id,
    divisionId: divData?.id,
    division: divData?._id,
    academicYear: academicData._id,
    academicYearId: academicData.id,
    uniqueId: student.uniqueId,
    regNo: student.regNo,
    joiningDate: student.joiningDate,
    firstName: student.firstName,
    middleName: student.middleName,
    lastName: student.lastName,
    dob: student.dob,
    dobDate: typeof student.dob === 'string' ? student.dob.substr(5, 5) : null, // Safely handle non-string values
    gender: student.gender,
    blood: student.blood,
    birthPlace: student.birthplace,
    nationality: student.nationality,
    rollNo: student.rollNo,
    motherTongue: student.mothertongue,
    feeWaiverCategoryVal: feeWaiverCatData?._id,
    feeWaiverCategory: feeWaiverCatData?.id,
    religion: religionData?.id,
    religionVal: religionData?._id,
    caste: casteData?.id,
    casteVal: casteData?._id,
    house: houseData?.id,
    houseVal: houseData?._id,
    category: categoryData?.id,
    categoryVal: categoryData?._id,
    aadhar: student.aadhar,
    presentAddress: student.presentAddress,
    permanentAddress: student.permanentAddress,
    city: student.city,
    pin: student.pincode,
    country: student.country,
    state: student.state,
    phone: student.phone,
    mobile: student.mobile,
    email: student.email,
    guardianName: student.guardianName,
    fatherName: student.fatherName,
    fatherMobile: student.fatherMobile,
    fatherJob: student.fatherJob,
    motherName: student.motherName,
    motherMobile: student.motherMobile,
    motherJob: student.motherJob,
    complexion: student.complexion,
    weight: student.weight,
    height: student.height,
    identificationMark: student.identificationMark,
    clinicalHistory: student.clinicalHistory,
    allergicHistory: student.allergicHistory,
    emerContactName: student.emerContactName,
    emerContactNumber: student.emerContactNumber,
    prevSchoolName: student.prevSchoolName,
    prevSchoolAddress: student.prevSchoolAddress,
    relation: student.relation,
    qualification: student.qualification,
    isActive: true,
    deletedDate: null,
    createdBy: userId,
    createdDate: new Date()
});

const prepareStudentClassLinkData = (savedStudent, classData, divData, academicData, orgId, userId) => ({
    id: getUuid(),
    orgId,
    student: savedStudent._id,
    studentId: savedStudent.id,
    academicId: academicData.id,
    class: classData._id,
    classId: classData.id,
    division: divData?._id,
    divisionId: divData?.id,
    academicYear: academicData._id,
    academicYearId: academicData.id,
    isActive: true,
    deletedDate: null,
    createdBy: userId,
    createdDate: new Date()
});

const updateStudentWithClassLink = async (savedStudent, studentClassLink) => {
    await Student.findOneAndUpdate(
        { id: savedStudent.id },
        { $set: { studentClassLink: studentClassLink._id, studentClassLinkId: studentClassLink.id } },
        { new: true, useFindAndModify: false }
    ).exec();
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

const updateImportItem = (student, existItem, isImported = true) => {
    const index = existItem.findIndex(j => j.id === student.id);
    if (index >= 0) {
        existItem.splice(index, 1);
    }
    student.isImported = isImported??false;
    existItem.push(student);
};

module.exports.importStudent = importStudent;
