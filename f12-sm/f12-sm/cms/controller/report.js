
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const FeeCollection = require("../../models/FeeCollection");
const OrganizationMemberLink = require("../../modules/f12-node-organization-app/models/OrganizationMemberLink");
const User = require("../../modules/f12-node-user-app/models/User");
const Payment = require("../../modules/f12-node-organization-app/models/Payment");
const Student = require("../../models/Student");
const Class = require("../../models/Class");
const Academics = require("../../models/Academics");
const Division = require("../../models/Division");
const {getLatestAcademicYear, mapWildcard, getTemplate} = require("../../cms/library/base");
const FeeAllocation = require("../../models/FeeAllocation");
const FeeCategory = require("../../models/FeeCategory");
const FeeWaiver = require("../../models/FeeWaiver");
const FeeDate = require("../../models/FeeDate");
const Campaign = require("../../modules/f12-node-campaign-app/models/Campaign");
const {notifyGuardian, createCampaign} = require("../queue/sendNotification");
const {sendNotification} = require("../../modules/f12-node-user-app/utils/notification-util");
const logger = new Logger(process.env.LOG_LEVEL);

//NEED TO CHANGE AMOUNT
exports.individualStudentReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, si: studentId } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        //get student basic data
        const student = await Student.findOne({ id: studentId, deletedDate: null })
            .select('id firstName middleName lastName rollNo regNo guardianName presentAddress country state city pin')
            .populate('class', 'id name')
            .populate('division', 'id name')
            .populate('parent', 'phoneNumber')
            .exec();
        const studentData = {
            n : [student.firstName, student.middleName, student.lastName]
            .filter(name => name)
            .join(' '),
            rn: student.regNo,
            pn: student.parent.get('phoneNumber'),
            c: student.class?.get('name'),
            d: student.division.get('name'),
            gn: student.guardianName,
            a: student.presentAddress,
            cn: student.country,
            st: student.state,
            ci: student.city,
            p: student.pin
        }
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            deletedDate: null,
            academicId: academicId,
            studentId: studentId
        };

        const fields = 'id paymentDate fine discount receipt amount subFeeCategoryId';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
                populate('student', 'firstName middleName lastName uniqueId regNo').
                populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];
        let amountMap = {}; // To track amounts and other details by subFeeCategoryId

        for (let i = 0; i < list.length; i++) {
            const amount = list[i].amount;
            const receipt = list[i].receipt;
            const subFeeCategory = list[i].subFeeCategory.get('name');
            const subFeeCategoryId = list[i].subFeeCategoryId;
            const paymentDate = list[i].paymentDate;

            // Check if subFeeCategoryId is already in amountMap
            if (amountMap[subFeeCategoryId]) {
                // If it exists, accumulate the amount
                amountMap[subFeeCategoryId].a = parseFloat(amount) + parseFloat(amountMap[subFeeCategoryId].a);
                amountMap[subFeeCategoryId].r = receipt+','+amountMap[subFeeCategoryId].r;
            } else {
                // Otherwise, initialize the object in the map
                amountMap[subFeeCategoryId] = {
                    sfc: subFeeCategory,
                    a: parseFloat(amount),
                    r: receipt,
                    pd: paymentDate
                };
            }
        }

// Convert the amountMap values into the result array
        result = Object.values(amountMap);
        const ta = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.a??0), 0);
        studentData.ta = ta;

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            s: studentData,
            r: result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

//NOT USING
exports.batchWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, ci: classId, di: divisionId } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            deletedDate: null,
            academicId: academicId,
            divisionId: divisionId
        };

        if (classId) {
            query.classId = classId; // Add classId only if it's defined
        }
        if (divisionId) {
            query.divisionId = divisionId; // Add divisionId only if it's defined
        }
        const fields = 'id paymentDate receipt amount studentId classId divisionId';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
                populate('student', 'firstName middleName lastName uniqueId regNo').
                populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];
        let amountMap = {}; // To track amounts and other details by studentId

        for (let i = 0; i < list.length; i++) {
            const classId = list[i].classId;
            const divisionId = list[i].divisionId;
            const classData = await Class.findOne({ id : classId }).select('name');
            const divData = await Division.findOne({ id : divisionId }).select('name');
            const amount = list[i].amount;
            const student = list[i].student;
            const studentId = list[i].studentId;
            const paymentDate = list[i].paymentDate;
            const receipt = list[i].receipt;

            // Check if studentId is already in amountMap
            if (amountMap[studentId]) {
                // If it exists, accumulate the amount
                amountMap[studentId].a = parseFloat(amount) + parseFloat(amountMap[studentId].a);
                amountMap[studentId].r = amountMap[studentId].r+','+receipt;
            } else {
                // Otherwise, initialize the object in the map
                amountMap[studentId] = {
                    n: [student.get('firstName'), student.get('middleName'), student.get('lastName')]
                        .filter(name => name)
                        .join(' '),
                    ui: student.get('uniqueId'),
                    an: student.get('regNo'),
                    c: classData.name,
                    d: divData?.name,
                    r: receipt,
                    pd: paymentDate,
                    a: parseFloat(amount),
                };
            }
        }

// Convert the amountMap values into the result array
        result = Object.values(amountMap);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

//NOT USING
exports.courseWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, ci: classId } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            deletedDate: null,
            academicId: academicId,
            classId: classId
        };

        const fields = 'id amount studentId classId divisionId';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
                populate('student', 'firstName middleName lastName uniqueId regNo').
                populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];
        let amountMap = {}; // To track amounts and other details by studentId

        for (let i = 0; i < list.length; i++) {
            const classId = list[i].classId;
            const divisionId = list[i].divisionId;
            const classData = await Class.findOne({ id : classId }).select('name');
            const divData = await Division.findOne({ id : divisionId }).select('name');
            const amount = list[i].amount;
            const student = list[i].student;
            const studentId = list[i].studentId;

            // Check if studentId is already in amountMap
            if (amountMap[studentId]) {
                // If it exists, accumulate the amount
                amountMap[studentId].a = parseFloat(amount) + parseFloat(amountMap[studentId].a);
            } else {
                // Otherwise, initialize the object in the map
                amountMap[studentId] = {
                    n: [student.get('firstName'), student.get('middleName'), student.get('lastName')]
                        .filter(name => name)
                        .join(' '),
                    ui: student.get('uniqueId'),
                    an: student.get('regNo'),
                    c: classData.name,
                    d: divData.name,
                    a: parseFloat(amount),
                };
            }
        }

// Convert the amountMap values into the result array
        result = Object.values(amountMap);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.paidReports = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, pd: paidDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            deletedDate: null,
            paymentDate: paidDate
        };

        const fields = 'id fine discount receipt amount';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            FeeCollection.find(query).select(fields).
                populate('student', 'firstName middleName lastName uniqueId regNo').
                populate('class', 'name').
                populate('division', 'name').
                populate('feeDate', 'startDate dueDate endDate').
            sort(order).limit(limit).skip(skip).exec(),
            FeeCollection.countDocuments(query).exec()
        ]);

        const result = await Promise.all(
            list.map(async ({ id, student, classData, division }) => {
                const fullName = [student.firstName, student.middleName, student.lastName]
                    .filter(name => name)
                    .join(' ');
                const className = classData.get('name');
                const divisionName = division.get('name');
                return {
                    i: id,
                    n: fullName,
                    ui: student.uniqueId,
                    an: student.regNo,
                    c: className,
                    d: divisionName
                };
            })
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.dueReportByCourse = async (req, res) => {
    try {

        const classId = req.query.ci;
        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const feeAllocations = await FeeAllocation.find()
            .populate('subFeeCategory', 'id _id name');

// Step 2: Fetch all students based on different conditions
        let allStudents = await Student.find({ isActive : true, deletedDate: null, academicYearId: academicId, orgId : orgId }).
        populate('class', 'name')
            .populate('division', 'name');

// Step 3: Create a map to track fee dues per student and subFeeCategory
        const dueMap = {};

// Step 4: Loop through each fee allocation and process students accordingly
        for (const allocation of feeAllocations) {
            let students = [];

            // Handle allocation based on `feeFor`
            switch (allocation.feeFor) {
                case '1': // All Schools
                    students = allStudents;
                    break;

                case '2': // All students with specific classId
                    const studentsByClass = await Student.find({ isActive : true, deletedDate: null, academicYearId: academicId, classId: classId }).
                    populate('class', 'name')
                        .populate('division', 'name');
                    students = studentsByClass;
                    break;

                case '3': // Specific student in the division
                    students = await Student.find({
                        isActive : true,
                        deletedDate: null,
                        academicYearId: academicId,
                        id: allocation.studentId
                    }).populate('class', 'name')
                        .populate('division', 'name');
                    break;

                default:
                    continue; // Skip unrecognized `feeFor` values
            }

            // Step 5: Allocate the fee to each student for each subFeeCategory
            const subFeeId = allocation.subFeeCategory.id;
            const subFeeName = allocation.subFeeCategory.name;

            students.forEach(student => {
                const key = `${student.id}_${subFeeId}`;

                // Initialize dueMap entry if it doesn't exist
                if (!dueMap[key]) {
                    dueMap[key] = {
                        studentId: student.id,
                        name: student.firstName,
                        regNo: student.regNo,
                        className: student.class.get('name'),
                        divisionName: student.division?.get('name'),
                        guardianName: student.guardianName??null,
                        guardianPhone: student.guardianPhone??null,
                        permanentAddress: student.permanentAddress??null,
                        subFeeCategoryId: subFeeId,
                        subFeeCategoryName: subFeeName,
                        totalFee: 0,
                        amountPaid: 0,
                        dueFee: 0,
                    };
                }

                // Add to totalFee
                dueMap[key].totalFee += parseFloat(allocation.amount);
            });
        }

// Step 6: Fetch paid fees and update the dueMap with payments
        const feeCollections = await FeeCollection.find({
            deletedDate: null,
            academicYearId: academicId
        }).populate('subFeeCategory', 'id name');

        feeCollections.forEach(collection => {
            const key = `${collection.studentId}_${collection.subFeeCategory.id}`;

            if (dueMap[key]) {
                dueMap[key].amountPaid += parseFloat(collection.amountPaid ?? 0);
            }
        });

// Step 7: Calculate due fees for each entry in dueMap
        Object.keys(dueMap).forEach(key => {
            const studentDue = dueMap[key];
            studentDue.dueFee = parseFloat(studentDue.totalFee) - parseFloat(studentDue.amountPaid);
        });

// Step 8: Convert dueMap to an array for the final report
        const dueReport = Object.values(dueMap);
// Step 9: Organize report by student
        const studentMap = {};

        dueReport.forEach(item => {
            const { studentId, name, regNo, subFeeCategoryName, className, dueFee, divisionName, guardianName, guardianPhone, permanentAddress } = item;
            // Initialize student in studentMap if not present
            if (!studentMap[studentId]) {
                studentMap[studentId] = {
                    studentId,
                    name,
                    regNo,
                    className,
                    divisionName,
                    guardianName: guardianName??null,
                    guardianPhone: guardianPhone??null,
                    permanentAddress: permanentAddress??null
                };
            }

            // Add the fee category details directly as key-value pairs (without `subCategories` label)
            studentMap[studentId][subFeeCategoryName] = dueFee;
        });

// Final due report
        const finalReport = Object.values(studentMap).map(student => {
            // Calculate the total sum of all fee categories for each student
            const sum = Object.keys(student)
                .filter(key => key !== 'studentId' && key !== 'name' && key !== 'regNo' && key !== 'className' && key !== 'divisionName' && key !== 'guardianName' && key !== 'guardianPhone' && key !== 'permanentAddress') // Exclude unwanted keys
                .reduce((acc, key) => acc + student[key], 0); // Sum all fee amounts

            return {
                studentId: student.studentId,
                name: student.name,
                regNo: student.regNo,
                className: student.className,
                divisionName: student.divisionName,
                guardianName: student.guardianName??null,
                guardianPhone: student.guardianPhone??null,
                permanentAddress: student.permanentAddress??null,
                totalAmount: sum,
                ...Object.keys(student)
                    .filter(key => key !== 'studentId' && key !== 'name' && key !== 'regNo' && key !== 'className' && key !== 'divisionName' && key !== 'guardianName' && key !== 'guardianPhone' && key !== 'permanentAddress') // Exclude unwanted keys
                    .reduce((acc, key) => {
                        acc[key] = student[key];
                        return acc;
                    }, {})
            };
        });

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(Object.values(finalReport)));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.dueReportBySchool = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const feeAllocations = await FeeAllocation.find()
            .populate('subFeeCategory', 'id _id name');

        const classes = await Class.find({ orgId : orgId, deletedDate : null, academicId : academicId }).select('id');
        const classIds = classes.map(item => item?.id);

// Step 2: Fetch all students based on different conditions
        let allStudents = await Student.find({ isActive : true, deletedDate: null, academicYearId: academicId, orgId : orgId }).populate('class', 'name')
            .populate('division', 'name');

// Step 3: Create a map to track fee dues per student and subFeeCategory
        const dueMap = {};

// Step 4: Loop through each fee allocation and process students accordingly
        for (const allocation of feeAllocations) {
            let students = [];

            // Handle allocation based on `feeFor`
            switch (allocation.feeFor) {
                case '1': // All Schools
                    students = allStudents;
                    break;

                case '2': // All students with specific classId
                    const studentsByClass = await Student.find({ isActive : true, deletedDate: null, academicYearId: academicId, classId: {'$in' : classIds} }).
                    populate('class', 'name')
                        .populate('division', 'name');
                    students = studentsByClass;
                    break;

                case '3': // Specific student in the division
                    students = await Student.find({
                        isActive : true,
                        deletedDate: null,
                        academicYearId: academicId,
                        classId: {'$in' : classIds},
                        id: allocation.studentId
                    }).populate('class', 'name')
                        .populate('division', 'name');
                    break;

                default:
                    continue; // Skip unrecognized `feeFor` values
            }

            // Step 5: Allocate the fee to each student for each subFeeCategory
            const subFeeId = allocation.subFeeCategory.id;
            const subFeeName = allocation.subFeeCategory.name;

            students.forEach(student => {
                const key = `${student.id}_${subFeeId}`;

                // Initialize dueMap entry if it doesn't exist
                if (!dueMap[key]) {
                    dueMap[key] = {
                        studentId: student.id,
                        name: student.firstName,
                        regNo: student.regNo,
                        className: student.class.get('name'),
                        divisionName: student.division?.get('name'),
                        subFeeCategoryName: subFeeName,
                        totalFee: 0,
                        amountPaid: 0,
                        dueFee: 0,
                    };
                }

                // Add to totalFee
                dueMap[key].totalFee += parseFloat(allocation.amount);
            });
        }

// Step 6: Fetch paid fees and update the dueMap with payments
        const feeCollections = await FeeCollection.find({
            deletedDate: null,
            academicYearId: academicId
        }).populate('subFeeCategory', 'id name');

        feeCollections.forEach(collection => {
            const key = `${collection.studentId}_${collection.subFeeCategory.id}`;

            if (dueMap[key]) {
                dueMap[key].amountPaid += parseFloat(collection.amountPaid ?? 0);
            }
        });

// Step 7: Calculate due fees for each entry in dueMap
        Object.keys(dueMap).forEach(key => {
            const studentDue = dueMap[key];
            studentDue.dueFee = parseFloat(studentDue.totalFee) - parseFloat(studentDue.amountPaid);
        });

// Step 8: Convert dueMap to an array for the final report
        const dueReport = Object.values(dueMap);
// Step 9: Organize report by student
        const studentMap = {};

        dueReport.forEach(item => {
            const { studentId, name, regNo, subFeeCategoryName, className, dueFee, divisionName } = item;
            // Initialize student in studentMap if not present
            if (!studentMap[studentId]) {
                studentMap[studentId] = {
                    studentId,
                    name,
                    regNo,
                    className,
                    divisionName
                };
            }

            // Add the fee category details directly as key-value pairs (without `subCategories` label)
            studentMap[studentId][subFeeCategoryName] = dueFee;
        });

// Final due report
        const finalReport = Object.values(studentMap).map(student => {
            // Calculate the total sum of all fee categories for each student
            const sum = Object.keys(student)
                .filter(key => key !== 'studentId' && key !== 'name' && key !== 'regNo' && key !== 'className' && key !== 'divisionName') // Exclude unwanted keys
                .reduce((acc, key) => acc + student[key], 0); // Sum all fee amounts

            return {
                studentId: student.studentId,
                name: student.name,
                regNo: student.regNo,
                className: student.className,
                divisionName: student.divisionName,
                totalAmount: sum
            };
        });

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(Object.values(finalReport)));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.employeeReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            deletedDate: null,
            orgId: req.user.orgId
        };

        const fields = 'id createdDate uId role designation';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            OrganizationMemberLink.find(query).select(fields).
            populate('user').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const user = item.user;
            result.push({
                i : user.get('id'),
                fn : user.get('firstName')??null,
                ln : user.get('lastName')??null,
                g : user.get('gender')??null,
                ph : user.get('phoneNumber')??null,
                m : user.get('mobile')??null,
                e : user.get('email')??null,
                ed : user.get('education')??null,
                oc : user.get('occupation')??null,
                ad : user.get('address')??null,
                c : user.get('city')??null,
                p : user.get('pin')??null,
                co : user.get('country')??null,
                st : user.get('state')??null,
                cd : item.createdDate,
                ui : item.uId??null,
                r : item.role??[],
                d : item.designation??null
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.classWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, ci : classId, di : divisionId } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            isActive : true,
            deletedDate: null,
            classId: classId,
            academicYearId: academicId,
            orgId: req.user.orgId
        };
        if (divisionId) {
            query.divisionId = divisionId;
        }

        const fields = 'id uniqueId regNo rollNo firstName middleName lastName guardianName guardianPhone';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Student.find(query).select(fields).
            populate('class', 'name').
            populate('division', 'name').
            populate('parent', 'firstName lastName mobile phoneNumber').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            result.push({
                i : item.id,
                ui : item.uniqueId??null,
                an : item.regNo??null,
                rn : item.rollNo??null,
                cn : item.class.get('name')??null,
                dn : item.division.get('name')??null,
                n: `${item.firstName ?? ''} ${item.middleName ?? ''} ${item.lastName ?? ''}`.trim(),
                pn : item.parent.get('firstName')??null,
                pm : item.parent.get('phoneNumber')??null
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.courseWisePaidReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, ci : classId } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            deletedDate: null,
            academicId: academicId,
            isCancelled: false,
            orgId: req.user.orgId
        };

        const fields = 'id amount fine discount';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Payment.find(query)
                .select(fields)
                .populate({
                    path: 'linkedStudent',
                    match: { classId: classId },
                    select: 'id classId divisionId uniqueId regNo firstName middleName lastName'
                })
                .sort(order)
                .limit(limit)
                .skip(skip)
                .exec()
        ]);

        let resultMap = new Map();

        const courseMap = new Map();
        const courses = await Class.find().select('id name');
        courses.forEach(course => courseMap.set(course.id, course.name));

        const divisionMap = new Map();
        const divisions = await Division.find().select('id name');
        divisions.forEach(division => divisionMap.set(division.id, division.name));

        for (let i = 0; i < list.length; i++) {
            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');

            const studentId = list[i].linkedStudent?.get('id');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' '); // Join names and filter out any undefined parts

            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN

            const calculatedAmount = amount + fine - discount;

            if (!resultMap.has(studentId)) {
                resultMap.set(studentId, {
                    i: studentId,
                    ui: list[i].linkedStudent?.get('uniqueId'),
                    an: list[i].linkedStudent?.get('regNo'),
                    c: courseMap.get(classId),
                    d: divisionMap.get(divisionId),
                    n: studentName,
                    pya: 0,
                    cya: calculatedAmount, // Initialize with calculated amount
                });
            } else {
                // If student already exists, update the accumulated amounts
                const studentRecord = resultMap.get(studentId);
                studentRecord.cya += calculatedAmount; // Update totalAmount
                studentRecord.pya += 0;
            }
        }

        const resultArray = Array.from(resultMap.values());

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArray
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.feeWaiverReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, ci : classId, di : divisionId, fwc : feeWaiverCategory, fc : feeCategory, sfc : subFeeCategory } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        const query = {
            isActive : true,
            feeWaiverCategoryVal: { '$ne' : null },
            deletedDate: null,
            academicYearId: academicId,
            orgId: req.user.orgId
        };
        if (classId) {
            const classIds = classId.split(',');
            query.classId = { '$in' : classIds };
        }
        if (divisionId) {
            const divisionIds = divisionId.split(',');
            query.divisionId = { '$in' : divisionIds };
        }
        if (feeWaiverCategory) {
            query.feeWaiverCategory = feeWaiverCategory;
        }

        const fields = 'id uniqueId regNo rollNo firstName middleName lastName dob guardianName guardianPhone gender';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Student.find(query).select(fields).
            populate('class', 'name id').
            populate('division', 'name id').
            populate('feeWaiverCategoryVal', 'name').
            populate('parent', 'firstName lastName phoneNumber address email').
            sort(order).limit(limit).skip(skip).exec()
        ]);
        let result = [];

        for (let i = 0; i < list.length; i++) {
            //GET FEE WAIVER
            const feeQuery = { deletedDate : null };
            if (feeWaiverCategory) {
                feeQuery.category = feeWaiverCategory;
            }
            if (feeCategory) {
                feeQuery.feeCategoryId = feeCategory;
            }
            if (subFeeCategory) {
                feeQuery.subFeeCategoryId = subFeeCategory;
            }
            const feeWaiver = await FeeWaiver.findOne(feeQuery).select('exemptionDeduction').populate('subFeeCategory', 'name').populate('feeCategory', 'name');
            const item = list[i];

            if (feeWaiver) {
                const exemptionDeduction = feeWaiver.exemptionDeduction;
                const subFeeCat = feeWaiver.subFeeCategory.get('name');
                const feeCat = feeWaiver.feeCategory.get('name');
                result.push({
                    i: item.id,
                    ui: item.uniqueId ?? null,
                    an: item.regNo ?? null,
                    rn: item.rollNo ?? null,
                    n: `${item.firstName ?? ''} ${item.middleName ?? ''} ${item.lastName ?? ''}`.trim(),
                    ci: item.class.get('id') ?? null,
                    cn: item.class.get('name') ?? null,
                    di: item.division?.get('id') ?? null,
                    dn: item.division?.get('name') ?? null,
                    g: item.gender ?? null,
                    fwc: item.feeWaiverCategoryVal?.get('name') ?? null,
                    dob: item.dob ?? null,
                    pn: item.parent?.get('firstName') ?? null,
                    pm: item.parent?.get('phoneNumber') ?? null,
                    pa: item.parent?.get('address') ?? null,
                    pe: item.parent?.get('email') ?? null,
                    ed: exemptionDeduction ?? null,
                    sfc: subFeeCat ?? null,
                    fc: feeCat ?? null,
                })
            } else {
                result.push({
                    i: item.id,
                    ui: item.uniqueId ?? null,
                    an: item.regNo ?? null,
                    rn: item.rollNo ?? null,
                    n: `${item.firstName ?? ''} ${item.middleName ?? ''} ${item.lastName ?? ''}`.trim(),
                    ci: item.class.get('id') ?? null,
                    cn: item.class.get('name') ?? null,
                    di: item.division?.get('id') ?? null,
                    dn: item.division?.get('name') ?? null,
                    g: item.gender ?? null,
                    fwc: item.feeWaiverCategoryVal?.get('name') ?? null,
                    dob: item.dob ?? null,
                    pn: item.parent?.get('firstName') ?? null,
                    pm: item.parent?.get('phoneNumber') ?? null,
                    pa: item.parent?.get('address') ?? null,
                    pe: item.parent?.get('email') ?? null,
                    sfc: null,
                    fc: null
                })
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.receiptWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, sd : startDate, ed : endDate, t : type } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            type: type,
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };

        const fields = 'id subFeeCategoryId academicId type amount fine discount receiptNumber createdBy note';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId').
            populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec()
        ]);

        // Pre-fetch data to reduce database calls
        const academicMap = new Map();
        const academics = await Academics.find().select('id name');
        academics.forEach(academic => academicMap.set(academic.id, academic.name));

        const courseMap = new Map();
        const courses = await Class.find().select('id name');
        courses.forEach(course => courseMap.set(course.id, course.name));

        const divisionMap = new Map();
        const divisions = await Division.find().select('id name');
        divisions.forEach(division => divisionMap.set(division.id, division.name));

        let resultMap = [];

        for (let i = 0; i < list.length; i++) {
            const createdBy = await User.findOne({ id: list[i].createdBy }).select('firstName lastName');
            const createdByName = [createdBy.firstName, createdBy.lastName].filter(Boolean).join(' ');

            const academicId = list[i].academicId;
            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');

            const studentId = list[i].linkedStudent?.get('id');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' '); // Join names and filter out any undefined parts

            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN

            const calculatedAmount = amount + fine - discount;
            resultMap.push({
                i: studentId,
                r: list[i].receiptNumber,
                s: academicMap.get(academicId),
                an: list[i].linkedStudent?.get('regNo'),
                c: courseMap.get(classId),
                d: divisionMap.get(divisionId),
                n: studentName,
                a: amount, // Initialize with current amount
                f: fine, // Initialize with current fine
                di: discount, // Initialize with current discount
                ta: calculatedAmount, // Initialize with calculated amount
                m: list[i].type, // Initialize with type
                re: list[i].note ?? null, // Initialize with note
                cb: createdByName,
                [subFeeName]: amount // Initialize subFeeName with current amount
            });
            /*if (!resultMap.has(studentId)) {
                resultMap.set(studentId, {
                    i: studentId,
                    r: list[i].receiptNumber,
                    s: academicMap.get(academicId),
                    an: list[i].linkedStudent?.get('regNo'),
                    c: courseMap.get(classId),
                    d: divisionMap.get(divisionId),
                    n: studentName,
                    a: amount, // Initialize with current amount
                    f: fine, // Initialize with current fine
                    di: discount, // Initialize with current discount
                    ta: calculatedAmount, // Initialize with calculated amount
                    m: list[i].type, // Initialize with type
                    re: list[i].note ?? null, // Initialize with note
                    cb: createdByName,
                    [subFeeName]: amount // Initialize subFeeName with current amount
                });
            } else {
                // If student already exists, update the accumulated amounts
                const studentRecord = resultMap.get(studentId);
                studentRecord.a += amount; // Sum amounts
                studentRecord.f += fine; // Sum fines
                studentRecord.di += discount; // Sum discounts
                studentRecord.ta += calculatedAmount; // Update totalAmount

                // Check if the subFeeName already exists and update accordingly
                studentRecord[subFeeName] = (studentRecord[subFeeName] || 0) + amount; // Sum amounts for the same subFeeName
            }*/
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result : Array.from(resultMap.values()).map(student => {
                // Create a new object without unwanted fields
                const { amount, fine, discount, totalAmount, ...filteredStudent } = student;
                return filteredStudent;
            })
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.cashierWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled: false,
            orgId: req.user.orgId
        };


        const fields = 'id type amount fine discount createdBy';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Payment.find(query)
                .select(fields)
                .sort(order)
                .limit(limit)
                .skip(skip)
                .exec()
        ]);

        const resultMap = new Map();

        for (const payment of list) {
            const { createdBy, type } = payment;
            const amount = parseFloat(payment.amount) || 0;
            const fine = parseFloat(payment.fine) || 0;
            const discount = parseFloat(payment.discount) || 0;
            const calculatedAmount = amount + fine - discount;

            // Fetch the user's name
            const createdByData = await User.findOne({ id: createdBy }).select('firstName lastName');
            const createdByName = createdByData
                ? `${createdByData.firstName}${createdByData.lastName ? ' ' + createdByData.lastName : ''}`
                : 'Unknown';

            // Initialize or update the creator record
            if (!resultMap.has(createdBy)) {
                resultMap.set(createdBy, {
                    c: createdByName,
                    payments: {},
                    ta: calculatedAmount,
                });
            } else {
                const creatorRecord = resultMap.get(createdBy);
                creatorRecord.ta += calculatedAmount; // Update totalAmount
            }

            // Update the payment type amounts
            const creatorRecord = resultMap.get(createdBy);
            creatorRecord.payments[type] = (creatorRecord.payments[type] || 0) + calculatedAmount;
        }

// Convert the result map to an array and format the output
        const resultArray = Array.from(resultMap.values()).map(({ c, ta, payments }) => ({
            c,
            ...payments, // Spread the payments directly into the object,
            ta
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({ result: resultArray }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.paymentModeWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled: false,
            orgId: req.user.orgId
        };


        const fields = 'id type amount fine discount subFeeCategoryId';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            Payment.find(query)
                .select(fields)
                .populate('subFeeCategory', 'name')
                .sort(order)
                .limit(limit)
                .skip(skip)
                .exec()
        ]);

        const resultMap = new Map();
        const typeSums = {}; // To hold sums for each payment type
        let overallTotal = 0; // To hold the overall total amount

        for (const payment of list) {
            const { subFeeCategoryId, type } = payment;
            const amount = parseFloat(payment.amount) || 0;
            const fine = parseFloat(payment.fine) || 0;
            const discount = parseFloat(payment.discount) || 0;
            const calculatedAmount = amount + fine - discount;

            const subFeeCategoryName = payment.subFeeCategory.get('name');

            // Initialize record for subFeeCategory if it doesn't exist
            if (!resultMap.has(subFeeCategoryId)) {
                resultMap.set(subFeeCategoryId, {
                    fc: subFeeCategoryName,
                    payments: {},
                    ta: calculatedAmount,
                });
            } else {
                const creatorRecord = resultMap.get(subFeeCategoryId);
                creatorRecord.ta += calculatedAmount; // Update totalAmount
            }

            const creatorRecord = resultMap.get(subFeeCategoryId);
            creatorRecord.payments[type] = (creatorRecord.payments[type] || 0) + calculatedAmount;

            // Update total for each payment type
            if (!typeSums[type]) {
                typeSums[type] = 0; // Initialize if not present
            }
            typeSums[type] += calculatedAmount; // Accumulate the amount for the type

            // Update overall total amount
            overallTotal += calculatedAmount;
        }

// Convert resultMap to an array
        const resultArray = Array.from(resultMap.values()).map(({ fc, ta, payments }) => ({
            fc,
            ...payments,
            ta
        }));

// Add total entry
        const totalEntry = {
            fc: 'Total',
            ta: overallTotal, // Overall total amount
            ...typeSums // Spread the sums of each payment type into the total entry
        };

        resultArray.push(totalEntry);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({result: resultArray}));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.collectiveReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, m : modeOfPay, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };

        if (startDate) {
            query.paymentDate = {'$gte' : startDate}
        }
        if (startDate) {
            query.paymentDate = {'$lte' : endDate}
        }
        if (modeOfPay) {
            query.type = modeOfPay;
        }
        const fields = 'id subFeeCategoryId academicId type amount paymentDate note fine discount receiptNumber createdBy note';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId uniqueId regNo feeWaiverCategory').
            populate('subFeeCategory', 'name').
            populate('feeDate', 'startDate dueDate').
            sort(order).limit(limit).skip(skip).exec(),
            Payment.countDocuments(query).exec()
        ]);

        // Pre-fetch data to reduce database calls
        const academicMap = new Map();
        const academics = await Academics.find().select('id name');
        academics.forEach(academic => academicMap.set(academic.id, academic.name));

        const courseMap = new Map();
        const courses = await Class.find().select('id name');
        courses.forEach(course => courseMap.set(course.id, course.name));

        const divisionMap = new Map();
        const divisions = await Division.find().select('id name');
        divisions.forEach(division => divisionMap.set(division.id, division.name));

        const feeWaiverCategoryMap = new Map();
        const feeWaiverCategories = await Division.find().select('id name');
        feeWaiverCategories.forEach(feeWaiverCategory => divisionMap.set(feeWaiverCategory.id, feeWaiverCategory.name));

        const resultArray = []; // To store sums of sub-fee categories

     /*   for (let i = 0; i < list.length; i++) {
            const createdBy = await User.findOne({ id: list[i].createdBy }).select('firstName lastName');
            const createdByName = [createdBy.firstName, createdBy.lastName].filter(Boolean).join(' ');

            const feeDate = list[i].feeDate;
            const dueDate = new Date(feeDate.get('dueDate'));
            const dueMonth = dueDate.toLocaleString('en-US', { month: 'long' });
            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');
            const feeWaiverCategoryId = list[i].linkedStudent?.get('feeWaiverCategory');

            const studentId = list[i].linkedStudent?.get('id');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' ');

            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0;
            const fine = parseFloat(list[i].fine) || 0;
            const discount = parseFloat(list[i].discount) || 0;
            const receiptNumber = list[i].receiptNumber;

            const calculatedAmount = amount + fine - discount;

            // Check if there is an existing entry with the same studentId, subFeeName, and dueMonth
            const existingEntry = resultArray.find(entry =>
                entry.i === studentId &&
                entry[subFeeName] &&
                entry[subFeeName][dueMonth]
            );

            if (existingEntry) {
                // If an entry exists, add the amount to the existing dueMonth's amount
                existingEntry[subFeeName][dueMonth] += amount;
                existingEntry.ta += calculatedAmount; // Update the total amount as well
            } else {
                // If no entry exists, create a new entry
                resultArray.push({
                    i: studentId,
                    n: studentName,
                    ui: list[i].linkedStudent?.get('uniqueId'),
                    an: list[i].linkedStudent?.get('regNo'),
                    fwc: feeWaiverCategoryMap.get(feeWaiverCategoryId) ?? null,
                    c: courseMap.get(classId),
                    d: divisionMap.get(divisionId),
                    r: receiptNumber,
                    oi: null,
                    ti: null,
                    ta: calculatedAmount,
                    cb: createdByName,
                    [subFeeName]: { [dueMonth]: amount } // Use dueMonth as the key inside an object
                });
            }
        }*/

        for (let i = 0; i < list.length; i++) {
            const feeDate = list[i].feeDate;
            const dueDate = new Date(feeDate.get('dueDate'));
            const dueMonth = dueDate.toLocaleString('en-US', { month: 'long' });
            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');
            const feeWaiverCategoryId = list[i].linkedStudent?.get('feeWaiverCategory');

            const studentId = list[i].linkedStudent?.get('id');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' ');

            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0;
            const fine = parseFloat(list[i].fine) || 0;
            const discount = parseFloat(list[i].discount) || 0;
            const receiptNumber = list[i].receiptNumber;

            const calculatedAmount = amount + fine - discount;

            // Push the structured data into the result array
            resultArray.push({
                i: studentId,
                n: studentName,
                ui: list[i].linkedStudent?.get('uniqueId'),
                an: list[i].linkedStudent?.get('regNo'),
                fwc: feeWaiverCategoryMap.get(feeWaiverCategoryId) ?? null,
                c: courseMap.get(classId),
                d: divisionMap.get(divisionId),
                r: receiptNumber,
                t: list[i].type,
                pd: list[i].paymentDate,
                re: list[i].note??null,
                a: amount,
                f: fine,
                di: discount,
                ta: calculatedAmount,
                [subFeeName]: { [dueMonth]: amount } // Use startDate as the key inside an object
            });
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result: resultArray
        }, totalItems));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.schoolFeeRegisterReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };

        const fields = 'id subFeeCategoryId academicId type amount fine discount receiptNumber createdBy note paymentDate';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId uniqueId regNo').
            populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec(),
            Payment.countDocuments(query).exec()
        ]);

        // Pre-fetch data to reduce database calls
        const academicMap = new Map();
        const academics = await Academics.find().select('id name');
        academics.forEach(academic => academicMap.set(academic.id, academic.name));

        const courseMap = new Map();
        const courses = await Class.find().select('id name');
        courses.forEach(course => courseMap.set(course.id, course.name));

        const divisionMap = new Map();
        const divisions = await Division.find().select('id name');
        divisions.forEach(division => divisionMap.set(division.id, division.name));

        const resultMap = new Map(); // To store student records
        let grandTotalAmount = 0; // Initialize grand total amount
        let grandTotalFine = 0; // Initialize grand total fine
        let grandTotalDiscount = 0; // Initialize grand total discount

        for (let i = 0; i < list.length; i++) {
            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');

            const studentId = list[i].linkedStudent?.get('id');
            const studentData = await Student.findOne({ id : studentId }).populate('feeWaiverCategoryVal', 'name');
            const feeWaiverCategory = studentData.feeWaiverCategoryVal?.get('name');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' '); // Join names and filter out any undefined parts

            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN
            const receiptNumber = list[i].receiptNumber;
            const paymentDate = list[i].paymentDate;
            const formattedDate = paymentDate.toISOString().slice(0, 10);

            const calculatedAmount = amount + fine - discount; // Calculate total amount

            if (studentId) {
                // Create or update student record
                if (!resultMap.has(studentId)) {
                    resultMap.set(studentId, {
                        si: studentId,
                        n: studentName,
                        ui: list[i].linkedStudent?.get('uniqueId'),
                        an: list[i].linkedStudent?.get('regNo'),
                        c: courseMap.get(classId),
                        d: divisionMap.get(divisionId),
                        fwc: feeWaiverCategory ?? null,
                        f: fine,
                        di: discount,
                        r: receiptNumber, // Initialize with the current receipt number
                        pd: formattedDate,
                        ta: calculatedAmount,
                        pda: 0,
                        [subFeeName]: amount
                    });
                } else {
                    // If student already exists, update the accumulated amounts
                    const studentRecord = resultMap.get(studentId);
                    studentRecord.f += fine; // Sum fines
                    studentRecord.di += discount; // Sum discounts
                    studentRecord.ta += calculatedAmount; // Update totalAmount
                    // Correctly concatenate receipt numbers, ensuring each is unique
                    studentRecord.r += studentRecord.r ? `, ${receiptNumber}` : receiptNumber;
                    studentRecord.pd += studentRecord.pd ? `, ${formattedDate}` : formattedDate;
                    // Update sub-fee amounts
                    studentRecord[subFeeName] = (studentRecord[subFeeName] || 0) + amount; // Sum amounts for the same subFeeName
                }
            }

            // Update grand totals
            grandTotalAmount += amount;
            grandTotalFine += fine;
            grandTotalDiscount += discount;
        }

// Convert resultMap to an array
        const resultArray = Array.from(resultMap.values());

// Return the result
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result: resultArray
        }, totalItems));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.feePaidReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, m : modeOfPay, d: dateVal } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: dateVal,
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };
        if (modeOfPay !== 'all') {
            query.type = modeOfPay;
        }

        const fields = 'id subFeeCategoryId academicId type amount fine discount receiptNumber createdBy note';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId uniqueId regNo').
            populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec(),
            Payment.countDocuments(query).exec()
        ]);

        // Pre-fetch data to reduce database calls
        const academicMap = new Map();
        const academics = await Academics.find().select('id name');
        academics.forEach(academic => academicMap.set(academic.id, academic.name));

        const courseMap = new Map();
        const courses = await Class.find().select('id name');
        courses.forEach(course => courseMap.set(course.id, course.name));

        const divisionMap = new Map();
        const divisions = await Division.find().select('id name');
        divisions.forEach(division => divisionMap.set(division.id, division.name));

        const resultMap = new Map(); // To store student records
        const subFeeMap = new Map(); // To store sums of sub-fee categories
        let grandTotalAmount = 0; // Initialize grand total amount
        let grandTotalFine = 0; // Initialize grand total fine
        let grandTotalDiscount = 0; // Initialize grand total discount

        for (let i = 0; i < list.length; i++) {
            const createdBy = await User.findOne({ id: list[i].createdBy }).select('firstName lastName');
            const createdByName = [createdBy.firstName, createdBy.lastName].filter(Boolean).join(' ');

            const classId = list[i].linkedStudent?.get('classId');
            const divisionId = list[i].linkedStudent?.get('divisionId');

            const studentId = list[i].linkedStudent?.get('id');
            const studentName = [
                list[i].linkedStudent?.get('firstName'),
                list[i].linkedStudent?.get('middleName'),
                list[i].linkedStudent?.get('lastName')
            ].filter(Boolean).join(' '); // Join names and filter out any undefined parts

            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN
            const receiptNumber = list[i].receiptNumber;

            const calculatedAmount = amount + fine - discount; // Calculate total amount

            // Create or update student record
            if (!resultMap.has(studentId)) {
                resultMap.set(studentId, {
                    i: studentId,
                    n: studentName,
                    ui: list[i].linkedStudent?.get('uniqueId'),
                    an: list[i].linkedStudent?.get('regNo'),
                    c: courseMap.get(classId),
                    d: divisionMap.get(divisionId),
                    f: fine,
                    di: discount,
                    r: receiptNumber, // Initialize with the current receipt number
                    oi: null,
                    ti: null,
                    ta: calculatedAmount,
                    cb: createdByName,
                    [subFeeName]: amount
                });
            } else {
                // If student already exists, update the accumulated amounts
                const studentRecord = resultMap.get(studentId);
                studentRecord.f += fine; // Sum fines
                studentRecord.di += discount; // Sum discounts
                studentRecord.ta += calculatedAmount; // Update totalAmount
                // Correctly concatenate receipt numbers, ensuring each is unique
                studentRecord.r += studentRecord.r ? `, ${receiptNumber}` : receiptNumber;
                // Update sub-fee amounts
                studentRecord[subFeeName] = (studentRecord[subFeeName] || 0) + amount; // Sum amounts for the same subFeeName
            }

            // Update grand totals
            grandTotalAmount += amount;
            grandTotalFine += fine;
            grandTotalDiscount += discount;
        }

// Convert resultMap to an array
        const resultArray = Array.from(resultMap.values());

// Prepare the summary object for totals
        const totalSummary = {
            f: grandTotalFine, // Total fine
            di: grandTotalDiscount, // Total discount
            ui: 'Total', // For UI
            ta: grandTotalAmount + grandTotalFine - grandTotalDiscount, // Total amount calculation
        };

// Calculate totals for each sub-fee category
        const subFeeTotals = {};
        resultArray.forEach(studentRecord => {
            for (const key in studentRecord) {
                if (studentRecord.hasOwnProperty(key) && key !== 'i' && key !== 'an' && key !== 'a' && key !== 's' && key !== 'n' && key !== 'ui' && key !== 'c' && key !== 'd' && key !== 'f' && key !== 'di' && key !== 'r' && key !== 'oi' && key !== 'ti' && key !== 'ta' && key !== 'cb' && key !== 'm' && key !== 're') {
                    subFeeTotals[key] = (subFeeTotals[key] || 0) + studentRecord[key];
                }
            }
        });

// Add subFee totals to the summary object
        Object.assign(totalSummary, subFeeTotals);

// Add the total summary to the resultArray
        resultArray.push(totalSummary);

// Return the result
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result: resultArray
        }, totalItems));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.categoryWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, m : modeOfPay, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            type: modeOfPay,
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };

        const fields = 'id subFeeCategoryId academicId type amount fine discount receiptNumber createdBy note';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId uniqueId regNo').
            populate('subFeeCategory', 'name').
            sort(order).limit(limit).skip(skip).exec(),
            Payment.countDocuments(query).exec()
        ]);

        const resultMap = new Map(); // To store student records
        let grandTotalAmount = 0; // Initialize grand total amount
        let grandTotalFine = 0; // Initialize grand total fine
        let grandTotalDiscount = 0; // Initialize grand total discount

        for (let i = 0; i < list.length; i++) {

            const subFeeCategoryId = list[i].subFeeCategoryId;
            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN

            const calculatedAmount = amount + fine - discount; // Calculate total amount

            // Create or update student record
            if (!resultMap.has(subFeeCategoryId)) {
                resultMap.set(subFeeCategoryId, {
                    s: subFeeName,
                    f: fine,
                    di: discount,
                    ta: calculatedAmount
                });
            } else {
                // If student already exists, update the accumulated amounts
                const studentRecord = resultMap.get(subFeeCategoryId);
                studentRecord.f += fine; // Sum fines
                studentRecord.di += discount; // Sum discounts
                studentRecord.ta += calculatedAmount; // Update totalAmount
            }

            // Update grand totals
            grandTotalAmount += amount;
            grandTotalFine += fine;
            grandTotalDiscount += discount;
        }

// Convert resultMap to an array
        const resultArray = Array.from(resultMap.values());

// Prepare the summary object for totals
        const totalSummary = {
            total: grandTotalAmount + grandTotalFine - grandTotalDiscount, // Total amount calculation
            f: grandTotalFine, // Total fine
            di: grandTotalDiscount, // Total discount
        };


// Add the total summary to the resultArray
        resultArray.push(totalSummary);

// Return the result
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result: resultArray
        }, totalItems));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.groupCategoryWiseReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, m : modeOfPay, sd: startDate, ed: endDate } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const query = {
            paymentDate: {
                '$gte': startDate,
                '$lte': endDate
            },
            type: modeOfPay,
            subFeeCategoryId: { '$ne' : null },
            reference: 'STUDENT_FEE',
            deletedDate: null,
            isCancelled : false,
            orgId: req.user.orgId
        };

        const fields = 'id subFeeCategoryId academicId type amount fine discount receiptNumber createdBy note';
        const order = { createdDate: -1 };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list, totalItems] = await Promise.all([
            Payment.find(query).select(fields).
            populate('linkedStudent', 'id firstName middleName lastName classId divisionId uniqueId regNo').
            populate('subFeeCategory', 'name parentId').
            sort(order).limit(limit).skip(skip).exec(),
            Payment.countDocuments(query).exec()
        ]);

        const resultMap = new Map(); // To store student records
        let grandTotalAmount = 0; // Initialize grand total amount
        let grandTotalFine = 0; // Initialize grand total fine
        let grandTotalDiscount = 0; // Initialize grand total discount

        for (let i = 0; i < list.length; i++) {
            const feeCategoryId = list[i].subFeeCategory.get('parentId');
            const feeCategoryData = await FeeCategory.findOne({id: feeCategoryId}).select('name group');
            const subFeeCategoryId = list[i].subFeeCategoryId;
            const feeCategoryGroup = feeCategoryData.group;
            const feeCategoryName = feeCategoryData.name;
            const subFeeName = list[i].subFeeCategory?.name;
            const amount = parseFloat(list[i].amount) || 0; // Set default to 0 if NaN
            const fine = parseFloat(list[i].fine) || 0; // Set default to 0 if NaN
            const discount = parseFloat(list[i].discount) || 0; // Set default to 0 if NaN
            const receiptNumber = list[i].receiptNumber;

            const calculatedAmount = amount + fine - discount; // Calculate total amount

            if (feeCategoryGroup) {
                // Create or update student record
                if (!resultMap.has(feeCategoryGroup)) {
                    resultMap.set(feeCategoryGroup, {
                        fc: feeCategoryGroup,
                        f: fine,
                        di: discount,
                        ta: calculatedAmount
                    });
                } else {
                    // If student already exists, update the accumulated amounts
                    const studentRecord = resultMap.get(feeCategoryGroup);
                    studentRecord.f += fine; // Sum fines
                    studentRecord.di += discount; // Sum discounts
                    studentRecord.ta += calculatedAmount; // Update totalAmount
                }

                // Update grand totals
                grandTotalAmount += amount;
                grandTotalFine += fine;
                grandTotalDiscount += discount;
            }
        }

// Convert resultMap to an array
        const resultArray = Array.from(resultMap.values());

// Prepare the summary object for totals
        const totalSummary = {
            total: grandTotalAmount + grandTotalFine - grandTotalDiscount, // Total amount calculation
            f: grandTotalFine, // Total fine
            di: grandTotalDiscount, // Total discount
        };


// Add the total summary to the resultArray
        resultArray.push(totalSummary);

// Return the result
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            result: resultArray
        }, totalItems));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.dateWiseDueReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, ci: classId, di: divisionId, d: dateVal } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;


        //Get students
        const classIds = classId.split(',');
        let studentQuery = {
            isActive : true,
            deletedDate : null,
            classId : {'$in' : classIds}
        }
        let divisionIds = [];
        if (divisionId) {
            divisionIds = divisionId.split(',');
            studentQuery.divisionId = { '$in' : divisionIds}
        }
        const students = await Student.find(studentQuery).select('id _id');
        const studentIds = students.map((myObj) => myObj.id);
        if (!studentIds) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("NoDataFound", "No data found."));
        }

        const fields = 'id subFeeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        let query = {
            deletedDate: null,
            academicId: academicId,
            classId: { '$in': classIds },
            studentId: { '$in': studentIds }
        };

// If divisionId is provided, add it to the query
        if (divisionIds && divisionIds.length > 0) {
            query.divisionId = { '$in': divisionIds };
        }
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
            populate('student', 'firstName middleName lastName uniqueId regNo feeWaiverCategory guardianName guardianPhone parentId').
            populate('subFeeCategory').
            sort(order).limit(limit).skip(skip).exec()
        ]);

        let groupedResults = {};

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const uniqueId = item.student.get('uniqueId');
            const regNo = item.student.get('regNo');
            const guardianName = item.student.get('guardianName');
            //const guardianPhone = item.student.get('guardianPhone');
            const parentData = await User.findOne({id: item.student.get('parentId')}).select('phoneNumber');
            const previousDue = 0;
            const guardianPhone = parentData.phoneNumber;
            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
            const paidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const fineAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa ?? 0), 0);
            const discountAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.dia ?? 0), 0);
            //const paidAmountVal = paidAmount + discountAmount;
            const paidAmountVal = paidAmount + fineAmount - discountAmount;
            let dueAmountObj = await sumDueAmount(feeTerms);
            let dueAmountVal = dueAmountObj?.totalDueAmount;
            let dueAmountCount = dueAmountObj?.filteredTermsCount;
            const unpaidCount = await countUnpaidTerms(feeTerms);

//GET SUB FEE CATEGORY
            const subFeeCategoryDataVal = item.subFeeCategory;
            const feeCatId = subFeeCategoryDataVal.get('parentId');
            const feeCat = await FeeCategory.findOne({id: feeCatId, deletedDate: null}).select('name');
            const feeDateCount = await FeeDate.countDocuments({
                subFeeCategoryId: subFeeCategoryDataVal.get('id'),
                deletedDate: null
            });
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
                totalAmount = parseInt(unpaidCount) * singleAmount;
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
                const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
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

                let isCompleted = await checkCompletion(feeTerms);

                if (!groupedResults[studentId]) {
                    groupedResults[studentId] = {
                        studentId,
                        studentName,
                        uniqueId,
                        regNo,
                        guardianName,
                        guardianPhone,
                        previousDue,
                        feeCategories: []
                    };
                }

                groupedResults[studentId].feeCategories.push({
                    singleAmount,
                    dueAmount,
                    fineAmountValue,
                    isCompleted
                });
            }
        }

// Calculate total due and fine amounts per student
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];

            // Filter out students with dueAmountCount <= 0
            const totalDueAmount = student.feeCategories.reduce((sum, category) => sum + (category.dueAmount || 0), 0);
            const totalFineAmount = student.feeCategories.reduce((sum, category) => sum + (category.fineAmountValue || 0), 0);

            if (totalDueAmount <= 0) continue;  // Skip students without any due amount

            const total = totalDueAmount + totalFineAmount;

            finalResult.push({
                si: student.studentId,
                sn: student.studentName,
                ui: student.uniqueId ?? null,
                rn: student.regNo ?? null,
                gn: student.guardianName ?? null,
                gp: student.guardianPhone ?? null,
                da: totalDueAmount,
                fa: totalFineAmount,
                pd: 0,
                t: total
            });
        }

// Calculate the grand total of the 'total' field
        const grandTotal = finalResult.reduce((sum, student) => sum + student.t, 0);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArr: finalResult,
            gt: grandTotal
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.schoolWiseDueReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, d: dateVal } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;

        const fields = 'id subFeeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        const query = {
            deletedDate: null,
            orgId: req.user.orgId,
            academicId: academicId
        };
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields)
                .populate('student', 'firstName middleName lastName regNo feeWaiverCategory classId divisionId')
                .populate('subFeeCategory')
                .sort(order).limit(limit).skip(skip).exec()
        ]);

        let groupedResults = {};

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const regNo = item.student.get('regNo');
            const classId = item.student.get('classId');
            const divId = item.student.get('divisionId');
            const classData = await Class.findOne({ id: classId }).select('name');
            const divData = await Division.findOne({ id: divId }).select('name');
            const className = classData.name ?? null;
            const divName = divData.name ?? null;
            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
                });
            }

            let dueAmountObj = await sumDueAmount(feeTerms, dateVal);
            let dueAmountCount = dueAmountObj?.filteredTermsCount;

            if (dueAmountCount <= 0) continue; // Skip students with no dues

            const subFeeCategoryDataVal = item.subFeeCategory;
            let singleAmount = parseFloat(subFeeCategoryDataVal.get('amount'));

            let fineAmountValue = 0;
            if (subFeeCategoryDataVal && feeWaiver) {
                const exemptionDeduction = feeWaiver.get('exemptionDeduction') ?? '';
                if (exemptionDeduction === 'Exemption') {
                    continue;
                } else {
                    const deductionType = feeWaiver.get('deductionType');
                    const deductionAmount = feeWaiver.get('deductionAmount');
                    singleAmount -= deductionType === 'Amount' ? parseFloat(deductionAmount) : (singleAmount * deductionAmount / 100);
                }
            }

            const todayDate = new Date(dateVal).toISOString().slice(0, 10);
            const singleDueAmount = parseInt(dueAmountCount) * singleAmount;
            const filteredTerms = feeTerms.filter(term => term.dd < todayDate && !term.ip && term.pa > 0);
            const partialPayment = filteredTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);

            const subFeeCategoryData = await FeeCategory.findOne({
                id: item.subFeeCategoryId,
                isFineAdded: true,
                deletedDate: null
            }).select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');

            if (subFeeCategoryData) {
                const { type, fineAmount, fineType, fineIncrementIn, days, maxFineAmount } = subFeeCategoryData;
                let totalMonthVal = 0;
                for (let j = 0; j < feeTerms.length; j++) {
                    feeTerms[j]['ta'] = singleAmount ?? feeTerms[j].a;
                    feeTerms[j]['ua'] = feeTerms[j].ta - (feeTerms[j].pa + feeTerms[j].dia);
                    const isFinePaid = feeTerms[j].ifp;
                    const dueDate = new Date(feeTerms[j].dd);
                    const today = new Date(dateVal);
                    const perTermFine = fineAmount * feeTerms[j].a / 100;
                    const yearDiff = today.getFullYear() - dueDate.getFullYear();
                    const monthDiff = today.getMonth() - dueDate.getMonth();
                    //const totalMonths = yearDiff * 12 + monthDiff + 1;
                    const totalMonths = yearDiff * 12 + monthDiff;
                    totalMonthVal += totalMonths;

                    if (new Date(dueDate) < new Date(todayDate) && !isFinePaid) {
                        let fineTotal;
                        if (fineIncrementIn === 'Monthly') {
                            fineTotal = type === 'Amount' ? fineAmount : perTermFine;
                            fineAmountValue += parseInt(totalMonths) * parseFloat(fineTotal);
                        } else {
                            const diffInDays = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
                            const interval = Math.floor(diffInDays / days) + 1;
                            fineTotal = interval * (type === 'Amount' ? fineAmount : perTermFine);
                            if (fineTotal > maxFineAmount) fineTotal = maxFineAmount;
                            fineAmountValue += parseFloat(fineTotal);
                        }
                        feeTerms[j]['f'] = fineTotal;
                    }
                }
            }

            const isCompleted = await checkCompletion(feeTerms);

            if (!groupedResults[studentId]) {
                groupedResults[studentId] = {
                    studentId,
                    studentName,
                    regNo,
                    className,
                    divName,
                    feeCategories: []
                };
            }

            groupedResults[studentId].feeCategories.push({
                singleAmount,
                dueAmount,
                fineAmountValue,
                isCompleted
            });
        }

// Calculate total due and fine amounts per student
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];
            const totalDueAmount = student.feeCategories.reduce((sum, category) => sum + (category.dueAmount || 0), 0);
            const totalFineAmount = student.feeCategories.reduce((sum, category) => sum + (category.fineAmountValue || 0), 0);
            const total = totalDueAmount + totalFineAmount;

            finalResult.push({
                si: student.studentId,
                rn: student.regNo ?? null,
                cn: student.className ?? null,
                dn: student.divName ?? null,
                totalFineAmount: totalFineAmount ?? null,
                sn: student.studentName,
                t: total
            });
        }

        // Calculate the grand total of the 'total' field
        const grandTotal = finalResult.reduce((sum, student) => sum + student.t, 0);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArr: finalResult,
            gt: grandTotal
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.categoryWiseDueReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, ci: classId, di: divisionId, d: dateVal, fc: feeCategoryId  } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;

        //Get students
        const classIds = classId.split(',');
        let studentQuery = {
            isActive : true,
            deletedDate : null,
            classId : {'$in' : classIds}
        }
        if (divisionId) {
            const divisionIds = divisionId.split(',');
            studentQuery.divisionId = { '$in' : divisionIds}
        }
        const students = await Student.find(studentQuery).select('id _id');
        const studentIds = students.map((myObj) => myObj.id);
        if (!studentIds) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("NoDataFound", "No data found."));
        }

        const fields = 'id subFeeCategoryId feeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        const query = {
            deletedDate: null,
            academicId: academicId,
            feeCategoryId: feeCategoryId,
            studentId : {'$in': studentIds}
        };
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
            populate('student', 'firstName middleName lastName uniqueId regNo feeWaiverCategory guardianName parentId').
            populate('subFeeCategory').
            sort(order).limit(limit).skip(skip).exec()
        ]);

        const classData = await Class.findOne({ id : classId }).select('name');
        const divData = await Division.findOne({ id : divisionId }).select('name');
        const feeCatData = await FeeCategory.findOne({ id : feeCategoryId }).select('name');
        const className = classData?.name??null;
        const divName = divData?.name??null;
        const feeCatName = feeCatData.name??null;

        const groupedResults = {};

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const subFeeCategoryId = item.subFeeCategoryId;
            const subFeeCategoryName = item.subFeeCategory.get('name');
            const uniqueId = item.student.get('uniqueId');
            const regNo = item.student.get('regNo');
            const guardianName = item.student.get('guardianName');
            const parentData = await User.findOne({id: item.student.get('parentId')}).select('phoneNumber');
            // const guardianPhone = item.student.get('guardianPhone');
            const guardianPhone = parentData.phoneNumber;
            const previousDue = 0;
            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
            const paidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const fineAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa ?? 0), 0);
            const discountAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.dia ?? 0), 0);
            //const paidAmountVal = paidAmount + discountAmount;
            const paidAmountVal = paidAmount + fineAmount - discountAmount;
            let dueAmountObj = await sumDueAmount(feeTerms);
            let dueAmountVal = dueAmountObj?.totalDueAmount;
            let dueAmountCount = dueAmountObj?.filteredTermsCount;
            const unpaidCount = await countUnpaidTerms(feeTerms);

//GET SUB FEE CATEGORY
            const subFeeCategoryDataVal = item.subFeeCategory;
            const feeCatId = subFeeCategoryDataVal.get('parentId');
            const feeCat = await FeeCategory.findOne({id: feeCatId, deletedDate: null}).select('name');
            const feeDateCount = await FeeDate.countDocuments({
                subFeeCategoryId: subFeeCategoryDataVal.get('id'),
                deletedDate: null
            });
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
                totalAmount = parseInt(unpaidCount) * singleAmount;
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
                const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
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

                let isCompleted = await checkCompletion(feeTerms);

                if (!groupedResults[studentId]) {
                    groupedResults[studentId] = {
                        studentId,
                        studentName,
                        uniqueId,
                        regNo,
                        guardianName,
                        guardianPhone,
                        previousDue,
                        feeCategories: {}
                    };
                }

                if (!groupedResults[studentId].feeCategories[subFeeCategoryId]) {
                    groupedResults[studentId].feeCategories[subFeeCategoryId] = {
                        subFeeCategoryId,
                        subFeeCategoryName,
                        totalSingleAmount: 0,
                        totalDueAmount: 0,
                        totalFineAmount: 0,
                        isCompleted
                    };
                }

                groupedResults[studentId].feeCategories[subFeeCategoryId].totalSingleAmount += singleAmount;
                groupedResults[studentId].feeCategories[subFeeCategoryId].totalDueAmount += dueAmount;
                groupedResults[studentId].feeCategories[subFeeCategoryId].totalFineAmount += fineAmountValue;
            }
        }

// Format the final output
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];
            const feeCategories = Object.values(student.feeCategories);

            // Check if the student has any dueAmountCount > 0
            const hasDueAmount = feeCategories.some(category => category.totalDueAmount > 0);

            if (!hasDueAmount) continue; // Skip if no dueAmountCount > 0

            // Build an object for student data
            const studentData = {
                si: student.studentId,
                sn: student.studentName,
                ui: student.uniqueId,
                rn: student.regNo,
                gn: student.guardianName ?? null,
                gp: student.guardianPhone ?? null,
            };

            // Calculate total due and fine amounts for "Monthly Fee - Sub"
            feeCategories.forEach((category) => {
                const categoryName = category.subFeeCategoryName;
                const totalAmount = category.totalDueAmount + category.totalFineAmount;

                // Set the category total directly
                studentData[categoryName] = totalAmount;
            });

            // Calculate the overall totals
            const totalDueAmount = feeCategories.reduce((sum, category) => sum + (category.totalDueAmount || 0), 0);
            const totalFineAmount = feeCategories.reduce((sum, category) => sum + (category.totalFineAmount || 0), 0);
            studentData.t = totalDueAmount + totalFineAmount;

            finalResult.push(studentData);
        }

// Calculate the grand total of the 'total' field
        const grandTotal = finalResult.reduce((sum, student) => sum + student.t, 0);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArr: finalResult,
            gt: grandTotal,
            cn: className,
            dn: divName,
            dd: dateVal,
            fc: feeCatName
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.subCategoryWiseDueReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, d: dateVal, fc: feeCategoryId, sfc: subFeeCategoryId  } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;

        const fields = 'id subFeeCategoryId feeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        const query = {
            deletedDate: null,
            academicId: academicId,
            feeCategoryId: feeCategoryId,
            subFeeCategoryId: subFeeCategoryId
        };
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
            populate('student', 'firstName middleName lastName uniqueId regNo parentId feeWaiverCategory guardianName guardianPhone classId divisionId').
            populate('subFeeCategory').
            sort(order).limit(limit).skip(skip).exec()
        ]);

        const feeCatData = await FeeCategory.findOne({ id : feeCategoryId }).select('name');
        const subFeeCatData = await FeeCategory.findOne({ id : subFeeCategoryId }).select('name');
        const feeCatName = feeCatData.name??null;
        const subFeeCatName = subFeeCatData.name??null;

        const groupedResults = {};

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const uniqueId = item.student.get('uniqueId');
            const regNo = item.student.get('regNo');
            const guardianName = item.student.get('guardianName');
            const parentId = item.student.get('parentId');
            const parent = await User.findOne({ id : parentId }).select('phoneNumber');
            const guardianPhone = parent.phoneNumber;
            const classId = item.student.get('classId');
            const divisionId = item.student.get('divisionId');
            const classData = await Class.findOne({ id : classId }).select('name');
            const divData = await Division.findOne({ id : divisionId }).select('name');
            const className = classData.name??null;
            const divName = divData.name??null;
            const previousDue = 0;
            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
                });
            }

            let dueAmountObj = await sumDueAmount(feeTerms, dateVal);
            let dueAmountCount = dueAmountObj?.filteredTermsCount;

            const subFeeCategoryDataVal = item.subFeeCategory;
            let singleAmount = parseFloat(subFeeCategoryDataVal.get('amount'));

            let fineAmountValue = 0;
            if (subFeeCategoryDataVal && feeWaiver) {
                const exemptionDeduction = feeWaiver.get('exemptionDeduction') ?? '';
                if (exemptionDeduction === 'Exemption') {
                    continue;
                } else {
                    const deductionType = feeWaiver.get('deductionType');
                    const deductionAmount = feeWaiver.get('deductionAmount');
                    singleAmount -= deductionType === 'Amount' ? parseFloat(deductionAmount) : (singleAmount * deductionAmount / 100);
                }
            }

            const todayDate = new Date(dateVal).toISOString().slice(0, 10);
            const singleDueAmount = parseInt(dueAmountCount) * singleAmount;
            const filteredTerms = feeTerms.filter(term => term.dd < todayDate && !term.ip && term.pa > 0);
            const partialPayment = filteredTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);

            const subFeeCategoryData = await FeeCategory.findOne({
                id: item.subFeeCategoryId,
                isFineAdded: true,
                deletedDate: null
            }).select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');

            if (subFeeCategoryData) {
                const { type, fineAmount, fineType, fineIncrementIn, days, maxFineAmount } = subFeeCategoryData;
                let totalMonthVal = 0;
                for (let j = 0; j < feeTerms.length; j++) {
                    feeTerms[j]['ta'] = singleAmount ?? feeTerms[j].a;
                    feeTerms[j]['ua'] = feeTerms[j].ta - (feeTerms[j].pa + feeTerms[j].dia);
                    const isFinePaid = feeTerms[j].ifp;
                    const dueDate = new Date(feeTerms[j].dd);
                    const today = new Date(dateVal);
                    const perTermFine = fineAmount * feeTerms[j].a / 100;
                    const yearDiff = today.getFullYear() - dueDate.getFullYear();
                    const monthDiff = today.getMonth() - dueDate.getMonth();
                    //const totalMonths = yearDiff * 12 + monthDiff + 1;
                    const totalMonths = yearDiff * 12 + monthDiff;
                    totalMonthVal += totalMonths;

                    if (new Date(dueDate) < new Date(todayDate) && !isFinePaid) {
                        let fineTotal;
                        if (fineIncrementIn === 'Monthly') {
                            fineTotal = type === 'Amount' ? fineAmount : perTermFine;
                            fineAmountValue += parseInt(totalMonths) * parseFloat(fineTotal);
                        } else {
                            const diffInDays = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
                            const interval = Math.floor(diffInDays / days) + 1;
                            fineTotal = interval * (type === 'Amount' ? fineAmount : perTermFine);
                            if (fineTotal > maxFineAmount) fineTotal = maxFineAmount;
                            fineAmountValue += parseFloat(fineTotal);
                        }
                        feeTerms[j]['f'] = fineTotal;
                    }
                }
            }

            const isCompleted = await checkCompletion(feeTerms);

            if (!groupedResults[studentId]) {
                groupedResults[studentId] = {
                    studentId,
                    studentName,
                    uniqueId,
                    regNo,
                    className,
                    divName,
                    guardianName,
                    guardianPhone,
                    previousDue,
                    feeCategories: {}
                };
            }

            if (!groupedResults[studentId].feeCategories[subFeeCategoryId]) {
                groupedResults[studentId].feeCategories[subFeeCategoryId] = {
                    subFeeCategoryId,
                    totalSingleAmount: 0,
                    totalDueAmount: 0,
                    totalFineAmount: 0,
                    isCompleted
                };
            }

            groupedResults[studentId].feeCategories[subFeeCategoryId].totalSingleAmount += singleAmount;
            groupedResults[studentId].feeCategories[subFeeCategoryId].totalDueAmount += dueAmount;
            groupedResults[studentId].feeCategories[subFeeCategoryId].totalFineAmount += fineAmountValue;
        }

// Format the final output
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];
            const feeCategories = Object.values(student.feeCategories);

            // Check if the student has any dueAmountCount > 0
            const hasDueAmount = feeCategories.some(category => category.totalDueAmount > 0);

            if (!hasDueAmount) continue; // Skip if no dueAmountCount > 0

            // Build an object for student data
            const studentData = {
                si: student.studentId,
                sn: student.studentName,
                ui: student.uniqueId,
                rn: student.regNo,
                cn: student.className,
                dn: student.divisionName,
                gn: student.guardianName??null,
                gp: student.guardianPhone??null,
            };

            // Calculate the overall totals
            const totalDueAmount = feeCategories.reduce((sum, category) => sum + (category.totalDueAmount || 0), 0);
            const totalFineAmount = feeCategories.reduce((sum, category) => sum + (category.totalFineAmount || 0), 0);
            studentData.t = totalDueAmount + totalFineAmount;

            finalResult.push(studentData);
        }

// Calculate the grand total of the 'total' field
        const grandTotal = finalResult.reduce((sum, student) => sum + student.t, 0);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArr: finalResult,
            gt: grandTotal,
            fc: feeCatName,
            sfc: subFeeCatName,
            dd: dateVal
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

exports.courseWiseDueReport = async (req, res) => {
    try {

        const { l: limitParam, pn: pageNumber, t: type, ci: classId, d: dateVal  } = req.query;

        const limit = limitParam && parseInt(limitParam) > 0 ? parseInt(limitParam) : 0;
        const skip = pageNumber && parseInt(pageNumber) > 0 ? parseInt(pageNumber) * limit : 0;

        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;

        //Get students
        const students = await Student.find( { isActive : true, classId : classId, deletedDate : null }).select('id _id');
        const studentIds = students.map((myObj) => myObj.id);
        if (!studentIds) {
            return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("NoDataFound", "No data found."));
        }

        const fields = 'id subFeeCategoryId feeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        const query = {
            deletedDate: null,
            academicId: academicId,
            studentId : {'$in': studentIds}
        };
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
            populate('student', 'firstName middleName lastName uniqueId regNo feeWaiverCategory parentId' +
                ' classId divisionId guardianName guardianPhone').
            populate('subFeeCategory').
            sort(order).limit(limit).skip(skip).exec()
        ]);

        const classData = await Class.findOne({ id : classId }).select('name');
        const className = classData.name??null;

        const groupedResults = {};

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const subFeeCategoryId = item.subFeeCategoryId;
            const subFeeCategoryName = item.subFeeCategory.get('name');
            const uniqueId = item.student.get('uniqueId');
            const regNo = item.student.get('regNo');
            const guardianName = item.student.get('guardianName');
            const parentId = item.student.get('parentId');
            const parent = await User.findOne({ id : parentId }).select('address phoneNumber');
            const guardianPhone = parent.phoneNumber;
            const guardianAddress = parent.address;
            const classId = item.student.get('classId');
            const divId = item.student.get('divisionId');
            const classData = await Class.findOne({ id : classId }).select('name');
            const divData = await Division.findOne({ id : divId }).select('name');
            const className = classData.name??null;
            const divName = divData.name??null;

            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
                });
            }

            let dueAmountObj = await sumDueAmount(feeTerms, dateVal);
            let dueAmountCount = dueAmountObj?.filteredTermsCount;

            const subFeeCategoryDataVal = item.subFeeCategory;
            let singleAmount = parseFloat(subFeeCategoryDataVal.get('amount'));

            let fineAmountValue = 0;
            if (subFeeCategoryDataVal && feeWaiver) {
                const exemptionDeduction = feeWaiver.get('exemptionDeduction') ?? '';
                if (exemptionDeduction === 'Exemption') {
                    continue;
                } else {
                    const deductionType = feeWaiver.get('deductionType');
                    const deductionAmount = feeWaiver.get('deductionAmount');
                    singleAmount -= deductionType === 'Amount' ? parseFloat(deductionAmount) : (singleAmount * deductionAmount / 100);
                }
            }

            const todayDate = new Date().toISOString().slice(0, 10);
            const singleDueAmount = parseInt(dueAmountCount) * singleAmount;
            const filteredTerms = feeTerms.filter(term => term.dd < todayDate && !term.ip && term.pa > 0);
            const partialPayment = filteredTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);

            const subFeeCategoryData = await FeeCategory.findOne({
                id: item.subFeeCategoryId,
                isFineAdded: true,
                deletedDate: null
            }).select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');

            if (subFeeCategoryData) {
                const { type, fineAmount, fineType, fineIncrementIn, days, maxFineAmount } = subFeeCategoryData;
                let totalMonthVal = 0;
                for (let j = 0; j < feeTerms.length; j++) {
                    feeTerms[j]['ta'] = singleAmount ?? feeTerms[j].a;
                    feeTerms[j]['ua'] = feeTerms[j].ta - (feeTerms[j].pa + feeTerms[j].dia);
                    const isFinePaid = feeTerms[j].ifp;
                    const dueDate = new Date(feeTerms[j].dd);
                    const today = new Date();
                    const perTermFine = fineAmount * feeTerms[j].a / 100;
                    const yearDiff = today.getFullYear() - dueDate.getFullYear();
                    const monthDiff = today.getMonth() - dueDate.getMonth();
                    //const totalMonths = yearDiff * 12 + monthDiff + 1;
                    const totalMonths = yearDiff * 12 + monthDiff;
                    totalMonthVal += totalMonths;

                    if (new Date(dueDate) < new Date(todayDate) && !isFinePaid) {
                        let fineTotal;
                        if (fineIncrementIn === 'Monthly') {
                            fineTotal = type === 'Amount' ? fineAmount : perTermFine;
                            fineAmountValue += parseInt(totalMonths) * parseFloat(fineTotal);
                        } else {
                            const diffInDays = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
                            const interval = Math.floor(diffInDays / days) + 1;
                            fineTotal = interval * (type === 'Amount' ? fineAmount : perTermFine);
                            if (fineTotal > maxFineAmount) fineTotal = maxFineAmount;
                            fineAmountValue += parseFloat(fineTotal);
                        }
                        feeTerms[j]['f'] = fineTotal;
                    }
                }
            }

            const isCompleted = await checkCompletion(feeTerms);

            if (!groupedResults[studentId]) {
                groupedResults[studentId] = {
                    studentId,
                    uniqueId,
                    regNo,
                    studentName,
                    className,
                    divName,
                    guardianName,
                    guardianPhone,
                    guardianAddress,
                    feeCategories: {}
                };
            }

            if (!groupedResults[studentId].feeCategories[subFeeCategoryId]) {
                groupedResults[studentId].feeCategories[subFeeCategoryId] = {
                    subFeeCategoryId,
                    subFeeCategoryName,
                    totalSingleAmount: 0,
                    totalDueAmount: 0,
                    totalFineAmount: 0,
                    isCompleted
                };
            }

            groupedResults[studentId].feeCategories[subFeeCategoryId].totalSingleAmount += singleAmount;
            groupedResults[studentId].feeCategories[subFeeCategoryId].totalDueAmount += dueAmount;
            groupedResults[studentId].feeCategories[subFeeCategoryId].totalFineAmount += fineAmountValue;
        }

// Format the final output
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];
            const feeCategories = Object.values(student.feeCategories);
            // Check if the student has any dueAmountCount > 0
            const hasDueAmount = feeCategories.some(category => category.totalDueAmount > 0);

            if (!hasDueAmount) continue; // Skip if no dueAmountCount > 0

            // Build an object for student data
            const studentData = {
                si: student.studentId,
                rn: student.regNo,
                ui: student.uniqueId,
                sn: student.studentName,
                cn: student.className,
                dn: student.divName,
                gn: student.guardianName??null,
                gp: student.guardianPhone??null,
                ga: student.guardianAddress??null,
            };

            // Calculate total due and fine amounts for "Monthly Fee - Sub"
            feeCategories.forEach((category) => {
                const categoryName = category.subFeeCategoryName;
                const totalAmount = category.totalDueAmount + category.totalFineAmount;

                // Set the category total directly
                studentData[categoryName] = totalAmount;
            });

            // Calculate the overall totals
            const totalDueAmount = feeCategories.reduce((sum, category) => sum + (category.totalDueAmount || 0), 0);
            const totalFineAmount = feeCategories.reduce((sum, category) => sum + (category.totalFineAmount || 0), 0);
            studentData.t = totalDueAmount + totalFineAmount;

            finalResult.push(studentData);
        }

// Calculate the grand total of the 'total' field
        const grandTotal = finalResult.reduce((sum, student) => sum + student.t, 0);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            resultArr: finalResult,
            gt: grandTotal
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};

function checkCompletion(ft) {
    let isCompleted = true;

    // Iterate through each item in the ft array
    ft.forEach(item => {
        if (item.ta !== item.pa) {
            isCompleted = false;
        }
    });

    return isCompleted;
}

function sumDueAmount(feeTerms, dateVal = null) {
    let currentDate = new Date();
    if (dateVal) {
        currentDate = new Date(dateVal);
    }

    // Filter terms with dueDate less than currentDate and isPaid = false
    const filteredTerms = feeTerms.filter(term => {
        return new Date(term.dd) < currentDate && term.ip === false;
    });

    // Calculate the sum of `a` (due amount)
    const totalDueAmount = filteredTerms.reduce((sum, term) => {
        return sum + parseFloat(term.a); // Use the `a` key for amount
    }, 0);

    if (totalDueAmount > 0) {
        return {
            totalDueAmount: totalDueAmount,
            filteredTermsCount: filteredTerms.length,
        };
    }

    return null; // Or handle cases with no due amount
}

function countUnpaidTerms(feeTerms) {
    // Filter terms where isPaid (ip) is false
    const unpaidTerms = feeTerms.filter(term => term.ip === false);

    // Return the count of unpaid terms
    return unpaidTerms.length;
}

exports.sendNotification = async (req, res) => {
    try {

        //@TODO - GET DUE DETAILS
        const studentIds = req.body.sid;
        const studentIdArr = studentIds.split(',');

        const fields = 'id subFeeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        let query = {
            deletedDate: null,
            'student.id' : {'$in': studentIdArr }
        };

        const [list] = await Promise.all([
            FeeCollection.find(query).select(fields).
            populate('student', 'isActive isWithdraw deletedDate firstName middleName lastName uniqueId regNo feeWaiverCategory guardianName guardianPhone parentId').
            populate('subFeeCategory').
            sort(order).exec()
        ]);
        let groupedResults = {};
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const studentId = item.studentId;
            const classId = item.classId;
            const divisionId = item.divisionId;
            const uniqueId = item.student.get('uniqueId');
            const regNo = item.student.get('regNo');
            const guardianName = item.student.get('guardianName');
            const parentData = await User.findOne({id: item.student.get('parentId')}).select('phoneNumber');
            const previousDue = 0;
            const guardianPhone = parentData.phoneNumber;
            const studentName = [
                item.student.get('firstName'),
                item.student.get('middleName'),
                item.student.get('lastName')
            ].filter(Boolean).join(' ');

            const feeWaiverVal = item.student.get('feeWaiverCategory');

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
            const paidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa ?? 0), 0);
            const fineAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa ?? 0), 0);
            const discountAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.dia ?? 0), 0);
            //const paidAmountVal = paidAmount + discountAmount;
            const paidAmountVal = paidAmount + fineAmount - discountAmount;
            let dueAmountObj = await sumDueAmount(feeTerms);
            let dueAmountVal = dueAmountObj?.totalDueAmount;
            let dueAmountCount = dueAmountObj?.filteredTermsCount;
            const unpaidCount = await countUnpaidTerms(feeTerms);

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
                const dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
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

                let isCompleted = await checkCompletion(feeTerms);

                if (!groupedResults[studentId]) {
                    groupedResults[studentId] = {
                        studentId,
                        studentName,
                        uniqueId,
                        regNo,
                        guardianName,
                        guardianPhone,
                        previousDue,
                        classId,
                        divisionId,
                        feeCategories: []
                    };
                }

                groupedResults[studentId].feeCategories.push({
                    singleAmount,
                    dueAmount,
                    fineAmountValue,
                    isCompleted
                });
            }
        }
        // Calculate total due and fine amounts per student
        const finalResult = [];

        for (const studentId in groupedResults) {
            const student = groupedResults[studentId];

            // Filter out students with totalDueAmount <= 0
            const totalDueAmount = student.feeCategories.reduce((sum, category) => sum + (category.dueAmount || 0), 0);
            const totalFineAmount = student.feeCategories.reduce((sum, category) => sum + (category.fineAmountValue || 0), 0);

            if (totalDueAmount <= 0) continue;  // Skip students without any due amount

            const total = totalDueAmount + totalFineAmount;

            const feeTerms = student.feeCategories[0]?.feeTerms || {};

            //SEND PUSH NOTIFICATION
            let titleVal = 'Fee Due alert';
            let body = 'Fee Due alert';

            // GET TEMPLATE
            const templateData = await getTemplate(req.user.orgId, 'fee-due');
            if (templateData) {
                const wildcardValues = {
                    date: feeTerms.dueDate || new Date().toLocaleDateString(),  // Use feeTerms.dueDate if available, else fallback to current date
                    amount: totalDueAmount
                };

                // Ensure template data exists and map the wildcards
                if (templateData.description) {
                    body = await mapWildcard(templateData.description, wildcardValues);
                }
                if (templateData.name) {
                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                }
            }

            // Send the notification
            sendNotification('FEE_DUE_NOTIFICATION', student.studentId, 'Admin', body, titleVal, body, student.classId, student.divisionId);

            // Add student info to final result
            finalResult.push({
                si: student.studentId,
                sn: student.studentName,
                ui: student.uniqueId ?? null,
                rn: student.regNo ?? null,
                gn: student.guardianName ?? null,
                gp: student.guardianPhone ?? null,
                da: totalDueAmount,
                fa: totalFineAmount,
                t: total
            });
        }

        const studentIArr = finalResult.map((myObj) => myObj.si);
// Prepare campaign and send notifications
        const result = [];
        const currentDate = new Date();
        const dateString = currentDate.toISOString().split('T')[0]; // Extract current date in YYYY-MM-DD format
        const timeString = currentDate.toISOString().split('T')[1].split('.')[0]; // Extract current time in HH:mm:ss format
        for (const student of finalResult) {
            let titleVal = 'Fee Due Alert';
            let body = 'Fee Due Alert';

            // Fetch template for fee-due notifications
            const templateData = await getTemplate(req.user.orgId, 'fee-due');
            if (templateData) {
                const wildcardValues = {
                    date: feeTerms.dueDate || currentDate.toLocaleDateString(),
                    amount: student.totalDueAmount || 0,
                };

                // Map wildcards to template description and name
                if (templateData.description) {
                    body = await mapWildcard(templateData.description, wildcardValues);
                }
                if (templateData.name) {
                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                }
            }

            // Add student data to result array
            result.push({
                id: student.si,
                studentName: student.sn,
                guardianName: student.gn,
                guardianPhone: student.gp,
                body,
                title: titleVal
            });
        }

// Prepare campaign details
        const campaignArr = {
            orgId: req.user.orgId,
            name: '',
            topic: '',
            type: 'sms',
            content: '',
            scheduledDate: dateString,
            time: timeString,
            description: '',
            totalCount: result.length,
            item: result,
            createdBy: req.user.id,
        };

// Save campaign to the database
        const savedCampaign = await createCampaign(campaignArr);

// Notify guardians using saved campaign details
        await notifyGuardian(
            savedCampaign.id,
            studentIArr,
            req.user.orgId,
            savedCampaign.item,
            req.user.id
        );

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: 'Email sent successfully'
        }));

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
};
