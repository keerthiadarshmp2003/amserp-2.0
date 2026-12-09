
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const FeeCategory = require('../../models/FeeCategory');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const FeeDate = require("../../models/FeeDate");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const Payment = require("../../modules/f12-node-organization-app/models/Payment");
const FeeAllocation = require("../../models/FeeAllocation");
const FeeCollection = require("../../models/FeeCollection");
const Student = require("../../models/Student");
const Class = require("../../models/Class");
const Division = require("../../models/Division");
const {getLatestAcademicYear} = require("../../cms/library/base");
const axios = require("axios");
const FeeWaiver = require("../../models/FeeWaiver");
const logger = new Logger(process.env.LOG_LEVEL);

exports.feeCategories = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId : req.user.orgId };

        const divId = req.query.di;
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

        query.deletedDate = { '$eq': null };

        const fields = 'id';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const pipeline = [
            {
                $match: {
                    $or: [
                        { feeFor: '1' },
                        { $and: [{ divisionId: divId }, { feeFor: '3' }] },
                        { $and: [{ divisionId: divId }, { feeFor: '2' }] }
                    ]
                }
            },
            {
                $group: {
                    _id: '$feeCategoryId', // Group by feeCategoryId
                    feeCategory: { $first: '$feeCategory' }, // Include feeCategory information
                    items: { $push: "$$ROOT" } // Push all documents belonging to the same group into an array
                }
            },
            {
                $lookup: {
                    from: 'feecategories', // Assuming the collection name is 'feecategories'
                    localField: 'feeCategory',
                    foreignField: '_id',
                    as: 'feeCategory'
                }
            },
            {
                $unwind: '$feeCategory' // Unwind the feeCategory details
            },
            {
                $project: {
                    feeCategoryId: "$_id",
                    feeCategory: 1,
                    items: 1
                }
            },
            {
                $sort: order // Apply sorting based on the provided order
            },
            {
                $skip: skip // Apply pagination skip
            },
            {
                $limit: limit // Apply pagination limit
            }
        ];

        const list = await FeeAllocation.aggregate(pipeline).exec();
        const totalItems = await FeeCategory.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].feeCategory.id,
                n: list[i].feeCategory.name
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

exports.subFeeCategories = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId : req.user.orgId };

        const feeCategoryId = req.query.fi;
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

        query.deletedDate = { '$eq': null };

        const fields = 'id';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        query.feeCategoryId = feeCategoryId;
        const list = await FeeAllocation.find(query).select(fields).populate('subFeeCategory').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await FeeAllocation.countDocuments(query).exec();
        let uniqueIds = new Set();
        let result = [];

        for (let i = 0; i < list.length; i++) {
            let subFeeCategoryId = list[i].subFeeCategory.get('id');

            if (!uniqueIds.has(subFeeCategoryId)) {
                uniqueIds.add(subFeeCategoryId);
                result.push({
                    i: subFeeCategoryId,
                    n: list[i].subFeeCategory.get('name')
                });
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.feeTypesOld = async (req, res) => {
    try {

        const classIdVal = req.query.ci;
        const divId = req.query.di;
        const subFee = await FeeCategory.findOne({ id : req.params.id, deletedDate : null }).select('id feeType name');
        //GET DATE
        const dateList = await FeeDate.find({ subFeeCategoryId : subFee.id, deletedDate : null }).select('id amount dueDate endDate');
        const feeAllocations = await FeeAllocation.find({ deletedDate : null, subFeeCategoryId : subFee.id, classId: { $regex: new RegExp(classIdVal)}, divisionId: { $regex: new RegExp(divId)} }).select('id feeFor classId divisionId studentId');
        const studentCount = await Student.countDocuments({ classId: classIdVal, divisionId: divId, deletedDate : null });
        let studentIds = [];
        for (let i = 0; i < feeAllocations.length; i++) {
            const feeFor = feeAllocations[i].feeFor;
            switch (feeFor) {
                case '1':
                    const classIdArr = feeAllocations[i].classId.split(',');
                    //GET ALL STUDENT ID BY CLASS IDS
                    const students = await Student.find({classId: {'$in': classIdArr}, deletedDate: null}).select('id');
                    const studentIdArr = students.map(item => item?.id);
                    studentIds.push(studentIdArr);
                    break;
                case '2':
                    const classId = feeAllocations[i].classId;
                    const divIdArr = feeAllocations[i].divisionId.split(',');
                    //GET ALL STUDENT ID BY CLASS ID AND DIVISION IDS
                    const studentList = await Student.find({
                        divisionId: {'$in': divIdArr},
                        classId: classId,
                        deletedDate: null
                    }).select('id');
                    const studentIdArray = studentList.map(item => item?.id);
                    studentIds.push(studentIdArray);
                    break;
                case '3':
                    //GET STUDENT ID
                    studentIds.push(feeAllocations[i].studentId);
                    break;
            }
        }
        const nestedArray = [
            studentIds
        ];

        const flattenedArray = nestedArray.flat(Infinity);
        const uniqueArray = [...new Set(flattenedArray)];

        let dateArr = [];
        const classId = req.query.ci;
        const divisionId = req.query.di;
        for (let i = 0; i < dateList.length; i++) {
            const feeCollections = await FeeCollection.countDocuments({ deletedDate : null, classId : classId, divisionId : divisionId, feeDateId : dateList[i].id, isCompleted : true });
            let status = 'UNPAID';
            if (studentCount < feeCollections) {
                status = 'PAID';
            }
          /*  if (feeCollections > 0 && feeCollections === uniqueArray.length) {
                status = 'PAID';
            }*/
            dateArr.push({
                i: dateList[i].id,
                n: subFee.name,
                tc: studentCount,
                pc: feeCollections,
                st: status,
                a: dateList[i].amount,
                dd: dateList[i].dueDate,
                ed: dateList[i].endDate
            })
        }
        if (subFee) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(dateArr));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}


exports.feeTypes = async (req, res) => {
    try {

        const classIdVal = req.query.ci;
        const divId = req.query.di;
        const subFee = await FeeCategory.findOne({ id : req.params.id, deletedDate : null }).select('id feeType name');
        //GET DATE
        const dateList = await FeeDate.find({ subFeeCategoryId : subFee.id, deletedDate : null }).select('id amount dueDate endDate');
        const studentCount = await FeeCollection.countDocuments({ classId: classIdVal, divisionId: divId, subFeeCategoryId : req.params.id, deletedDate : null });

        let dateArr = [];
        const classId = req.query.ci;
        const divisionId = req.query.di;
        for (let i = 0; i < dateList.length; i++) {
            const termId = dateList[i].id;

            // Count the total students with paid status for the specific term
            const feeCollections = await FeeCollection.countDocuments({
                deletedDate: null,
                classId: classId,
                divisionId: divisionId,
                'feeTerm.termId': termId,
                'feeTerm.isPaid': true
            });

            // Get all fee collections for the specific term to calculate paid count
            const feeCollectionList = await FeeCollection.find({
                deletedDate: null,
                classId: classId,
                divisionId: divisionId,
                'feeTerm.termId': termId
            });

            let paidCount = 0;

            // Loop through each fee collection and count how many times the fee term is paid
            for (const collection of feeCollectionList) {
                for (const feeTerm of collection.feeTerm) {
                    if (feeTerm.termId === termId && feeTerm.isPaid) {
                        paidCount++;
                        break; // Stop after finding a paid term for this document
                    }
                }
            }

            // Determine the status based on whether all students have paid
            const status = (studentCount === paidCount) ? 'PAID' : 'UNPAID';

            // Push the result into dateArr with the necessary details
            dateArr.push({
                i: termId,
                n: subFee.name,
                tc: studentCount,
                pc: paidCount,
                st: status,
                a: dateList[i].amount,
                dd: dateList[i].dueDate,
                ed: dateList[i].endDate
            });
        }

        if (subFee) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(dateArr));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.viewFeeDetails = async (req, res) => {
    try {

        const id = req.params.id;
        const classId = req.query.ci;
        const divId = req.query.di;

        const dateArr = await FeeDate.findOne({ id : id, deletedDate : null }).select('id dueDate amount totalAmount').populate('subFeeCategory');
        //PAID STUDENTS
        const feeCollections = await FeeCollection.find({ 'feeTerm.termId' : id, classId : classId, divisionId : divId, deletedDate : null }).select('id amount feeTerm studentId');

// Loop through each fee collection and count how many times the fee term is paid
        let paidSum = 0;
        let unpaidSum = 0;
        let totalAmount = 0;
        const paidStu = [];

        for (const collection of feeCollections) {
            for (const feeTerm of collection.feeTerm) {
                // Check if termId matches the current dateArr.id
                if (feeTerm.termId === dateArr.id) {
                    totalAmount += parseFloat(feeTerm.amount) || 0;
                    if (feeTerm.isPaid) {
                        paidSum += parseFloat(feeTerm.paidAmount) || 0; // Sum paid amounts for paid terms
                    } else {
                        paidSum += feeTerm.paidAmount || 0; // Sum paid amounts for paid terms
                        unpaidSum += parseFloat(feeTerm.amount) || 0; // Sum amounts for unpaid terms
                    }
                    break; // Stop after finding a matching term for this document
                }
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ua: totalAmount - paidSum,
            dd: dateArr.dueDate,
            pa: paidSum,
            ta: totalAmount
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.viewFeeDetailsOld = async (req, res) => {
    try {

        const id = req.params.id;
        const classId = req.query.ci;
        const divId = req.query.di;

        const dateArr = await FeeDate.findOne({ id : id, deletedDate : null }).select('id dueDate amount').populate('subFeeCategory', 'totalAmount');
        const students = await Student.find({ classId : classId, divisionId : divId, deletedDate : null }).select('id');
        const totalStudents = students.map(item => item?.id);
        const totalStudentCount = totalStudents.length;
        //PAID STUDENTS
        const feeCollections = await FeeCollection.find({ isCompleted : true, feeDateId : id, classId : classId, divisionId : divId, deletedDate : null }).select('id amount studentId');
        let paidAmount = feeCollections.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
        const partialPaid = await FeeCollection.find({ isCompleted : false, feeDateId : id, classId : classId, divisionId : divId, deletedDate : null }).select('id amount studentId');
        if (partialPaid) {
            const partialAmount = partialPaid.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
            paidAmount = parseFloat(partialAmount) + parseFloat(paidAmount);
        }
        const paidStudents = feeCollections.map(item => item?.studentId);
        const unpaidStudents = totalStudents.filter(studentId => !paidStudents.includes(studentId));
        const unPaidStudentCount = unpaidStudents.length;
        const unPaidAmount = unPaidStudentCount * dateArr.amount;
        const totalAmount = totalStudentCount * dateArr.amount;
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ua: totalAmount - paidAmount,
            dd: dateArr.dueDate,
            pa: paidAmount,
            ta: totalAmount
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.feeStudentsOld = async (req, res) => {
    try {

        const id = req.params.id;
        const classId = req.query.ci;
        const divId = req.query.di;

        const dateArr = await FeeDate.findOne({ id: id, deletedDate: null }).select('id amount');

//GET DATE
        const students = await Student.find({ classId: classId, divisionId: divId, deletedDate: null }).select('id');
        const totalStudents = students.map(item => item?.id);

//PAID STUDENTS
        const feeCollections = await FeeCollection.find({ feeDateId: id, classId: classId, divisionId: divId, deletedDate: null })
            .populate('student', 'id firstName middleName lastName')
            .select('id amount studentId');

        const paidStudents = feeCollections.map(item => item?.studentId);
        const unpaidStudents = totalStudents.filter(studentId => !paidStudents.includes(studentId));

        const paidFormattedStudentList = feeCollections.map(student => {
            const fullName = [student?.student?.firstName, student?.student?.middleName, student?.student?.lastName]
                .filter(Boolean)
                .join(' ');

            let status = 'UNPAID';
            // Compare the student amount with dateArr amount
            if (parseFloat(student.amount) === parseFloat(dateArr.amount)) {
                status = 'PAID';
            }

            return {
                i: student?.id,
                si: student?.student?.id,
                n: fullName,
                a: parseFloat(student.amount), // Convert amount to float for summing
                ta: parseFloat(dateArr.amount), // total amount from dateArr
                s: status
            };
        });

        const studentList = await Student.find({ id: { '$in': unpaidStudents } })
            .select('id firstName middleName lastName');

        const unpaidFormattedStudentList = studentList.map(student => {
            const fullName = [student.firstName, student.middleName, student.lastName]
                .filter(name => name)
                .join(' ');

            return {
                i: student.id,
                si: student.id,
                n: fullName,
                a: 0, // Unpaid student has 0 amount
                ta: parseFloat(dateArr?.amount ?? 0),
                s: 'UNPAID'
            };
        });

// Merge the paid and unpaid lists
        const mergedStudentList = [...paidFormattedStudentList, ...unpaidFormattedStudentList];

// Group students by 'si' and sum amounts
        const groupedStudentList = mergedStudentList.reduce((acc, student) => {
            const existingStudent = acc.find(item => item.si === student.si);
            if (existingStudent) {
                // Sum the amounts for the same student (si)
                existingStudent.a += student.a;
            } else {
                acc.push({ ...student });
            }
            return acc;
        }, []);

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(groupedStudentList));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.feeStudents = async (req, res) => {
    try {

        const id = req.params.id;
        const classId = req.query.ci;
        const divId = req.query.di;

        const dateArr = await FeeDate.findOne({ id: id, deletedDate: null }).select('id amount');

//GET DATE
        const students = await Student.find({ classId: classId, divisionId: divId, deletedDate: null }).select('id');
        const totalStudents = students.map(item => item?.id);

        const feeCollections = await FeeCollection.find({ 'feeTerm.termId' : id, classId: classId, divisionId: divId, deletedDate: null })
            .populate('student', 'id firstName middleName lastName')
            .select('id amount studentId feeTerm');

        const paidStu = [];

// Loop through each fee collection and count how many times the fee term is paid
        for (const collection of feeCollections) {
            for (const feeTerm of collection.feeTerm) {
                // Check if termId matches and if the fee term is paid
                if (feeTerm.termId === dateArr.id) {
                    paidStu.push({
                        "i": collection.studentId, // Access studentId from the collection
                        "si": collection.studentId,
                        "n": [collection.student.get('firstName'), collection.student.get('middleName'), collection.student.get('lastName')]
                            .filter(name => name)
                            .join(' '),
                        "a": feeTerm.paidAmount,
                        "ta": feeTerm.amount,
                        "s": feeTerm.isPaid ? 'PAID' : 'UNPAID'
                    });
                    break; // Stop after finding a paid term for this document
                }
            }
        }


        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(paidStu));


    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.feeReceipts = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let divId = req.query.di;
        let classId = req.query.ci;
        let subFeeCatId = req.query.sfc;
        let academicId = req.query.ai;
        let feeDateId = req.params.id;

        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }

        let limit = 0, skip = 0;

// Construct the query
        let query = {
            feeDateId: feeDateId,
            subFeeCategoryId: subFeeCatId,
            deletedDate: null
        };

// Set pagination parameters
        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = (parseInt(req.query.pn) - 1) * limit;
        }

        const fields = 'id receiptNumber amount paymentDate';
        const order = {createdDate: -1};

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

// Execute the query
        const list = await Payment.find(query)
            .select(fields)
            .populate('linkedStudent', 'firstName middleName lastName classId divisionId')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await Payment.countDocuments(query).exec();

// Build the result array by filtering and mapping
        let result = list
            /*.filter(item => item.linkedStudent?.classId === classId && item.linkedStudent?.divisionId === divId)*/
            .map(item => ({
                i: item.id,
                n: [item.linkedStudent?.firstName, item.linkedStudent?.middleName, item.linkedStudent?.lastName]
                    .filter(Boolean)
                    .join(' '),
                r: item.receiptNumber ?? null,
                a: item.amount ?? 0,
                pd: item.paymentDate ?? ''
            }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {totalItems}));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.feeReceiptsOld = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let divId = req.query.di;
        let classId = req.query.ci;
        let subFeeCatId = req.query.sfc;
        let academicId = req.query.ai;
        let feeDateId = req.params.id;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }

        const studentId = req.query.si;
        let limit = 0, skip = 0, searchString = '';
        let query = { feeDateId : feeDateId, subFeeCategoryId : subFeeCatId, classId : classId, divisionId : divId, academicId: academicId, orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id receipt amount paymentDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await FeeCollection.find(query)
            .select(fields)
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await FeeCollection.countDocuments(query).exec();

        let result = [];
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            result.push({
                i: item.id,
                n: [item.student.get('firstName'), item.student.get('middleName'), item.student.get('lastName')]
                    .filter(name => name)
                    .join(' '),
                r: item.receipt??null,
                a: item.amount??0,
                pd: item.paymentDate??''
            })
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.generateReportOld = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        let academicName = '';
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
            academicName = academicData.name;
        }

        const id = req.params.id;
        let limit = 0, skip = 0, searchString = '';
        let query = { id : id , orgId: orgId, deletedDate: null };

        const fields = 'id receipt amount paymentDate fine';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const item = await FeeCollection.findOne(query)
            .select(fields)
            .populate('subFeeCategory', 'name id feeType')
            .populate('payment', 'type ')
            .populate('student', 'id firstName middleName lastName rollNo regNo guardianName classId divisionId')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const studentData = item.student;
        const classId = studentData.classId;
        const classData = await Class.findOne({ id : classId }).select('name');
        const divisionId = studentData.divisionId;
        const divisionData = await Division.findOne({ id : divisionId }).select('name');
        const studentArr = {
            i : studentData.id,
            n : [studentData?.firstName, studentData?.middleName, studentData?.lastName].filter(Boolean).join(' '),
            ro : studentData.rollNo,
            rn : studentData.regNo,
            gn : studentData.guardianName,
            c : classData.name??null,
            d : divisionData.name??null
        }

        const orgData = await Organization.findOne({ id : orgId }).select('name address')
        const result = {
            i: item.id,
            o: orgData.name,
            oa: orgData.address,
            sfc: item.subFeeCategory.name,
            ft: item.subFeeCategory.feeType,
            a: item.amount??0,
            pd: item.paymentDate??'',
            t: item.type??'',
            r: item.receipt??'',
            f: item.fine??0
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            sd: studentArr,
            ac: academicName,
            d : result
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.generateReport = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        let academicName = '';
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicName = academicData.name;
        }

        const id = req.params.id;
        let limit = 0, skip = 0;
        let query = { id : id , orgId: orgId, deletedDate: null };

        const fields = 'id type receiptNumber amount paymentDate discount fine';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const item = await Payment.findOne(query)
            .select(fields)
            .populate('subFeeCategory', 'name id feeType')
            .populate('linkedStudent', 'id firstName middleName lastName rollNo regNo guardianName classId divisionId')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const studentData = item.linkedStudent;
        const classId = studentData.classId;
        const classData = await Class.findOne({ id : classId }).select('name');
        const divisionId = studentData.divisionId;
        const divisionData = await Division.findOne({ id : divisionId }).select('name');
        const studentArr = {
            i : studentData.id,
            n : [studentData?.firstName, studentData?.middleName, studentData?.lastName].filter(Boolean).join(' '),
            ro : studentData.rollNo,
            rn : studentData.regNo,
            gn : studentData.guardianName,
            c : classData.name??null,
            d : divisionData.name??null
        }

        const orgData = await Organization.findOne({ id : orgId }).select('name address')
        const result = {
            i: item.id,
            o: orgData.name,
            oa: orgData.address,
            sfc: item.subFeeCategory.name,
            ft: item.subFeeCategory.feeType,
            a: parseFloat(item.amount)??0,
            pd: item.paymentDate??'',
            t: item.type??'',
            r: item.receiptNumber??'',
            f: parseFloat(item.fine)??0,
            d: parseFloat(item.discount)??0,
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            sd: studentArr,
            ac: academicName,
            d : result
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}


//PA

exports.feeCategoriesByStudent = async (req, res) => {
    try {

        const studentId = req.query.si;
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '', query = { studentId : studentId, academicId : academicId, orgId : req.user.orgId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l)??20;
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.name = new RegExp(searchString, 'i');
        }

        query.deletedDate = { '$eq': null };

        const fields = 'id feeCategoryId';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };

        const list = await FeeCollection.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const resultMap = new Map();

        for (let i = 0; i < list.length; i++) {
            const feeCategoryId = list[i].feeCategoryId;

            // Check if the feeCategoryId is already in the resultMap to avoid duplicates
            if (!resultMap.has(feeCategoryId)) {
                const feeCategory = await FeeCategory.findOne({ id: feeCategoryId }).select('id name');

                if (feeCategory) {
                    // Add unique feeCategory to the resultMap
                    resultMap.set(feeCategory.id, {
                        i: feeCategory.id,
                        n: feeCategory.name
                    });
                }
            }
        }

        const result = Array.from(resultMap.values());

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.subFeeCategoriesByStudent = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId : req.user.orgId };

        const feeCategoryId = req.query.fi;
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

        query.deletedDate = { '$eq': null };

        const fields = 'id';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        query.feeCategoryId = feeCategoryId;
        const list = await FeeAllocation.find(query).select(fields).populate('subFeeCategory').sort(order).limit(limit).skip(skip).exec();
        const totalItems = await FeeAllocation.countDocuments(query).exec();
        let uniqueIds = new Set();
        let result = [];

        for (let i = 0; i < list.length; i++) {
            let subFeeCategoryId = list[i].subFeeCategory.get('id');

            if (!uniqueIds.has(subFeeCategoryId)) {
                uniqueIds.add(subFeeCategoryId);
                result.push({
                    i: subFeeCategoryId,
                    n: list[i].subFeeCategory.get('name')
                });
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.getFeeData = async (req, res) => {
    try {

        const id = req.query.si;

        const studentData = await Student.findOne({ id : id }).select('feeWaiverCategory classId divisionId');
        const classId = studentData.classId;
        const divId = studentData.divisionId;
        const fields = 'id feeTerm amount discount subFeeCategoryId createdDate';
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        let query = { studentId : id, classId : classId, divisionId : divId, academicId: academicId, orgId: req.user.orgId, deletedDate: null };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);
        let totalAmount = 0;
        const list = await FeeCollection.find(query)
            .select(fields)
            .populate('subFeeCategory')
            .populate('feeWaiverCategory')
            .populate('student', 'firstName middleName lastName')
            .exec();

        const totalItems = await FeeCollection.countDocuments(query).exec();
        const feeWaiverVal = studentData.feeWaiverCategory;

        let result = [];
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
                    a: feeTerm[p].amount??0,
                    ip: feeTerm[p].isPaid??false,
                    dia: feeTerm[p].discountAmount??0,
                    ifp: feeTerm[p].isFinePaid??false,
                    fa: feeTerm[p].fineAmount??0,
                    pa: parseFloat(feeTerm[p].paidAmount || 0) - parseFloat(feeTerm[p].discountAmount || 0)
                })
            }
            const paidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa??0), 0);
            const fineAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa??0), 0);
            const discountAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.dia??0), 0);
            const paidAmountVal = paidAmount;
            let dueAmountObj = await sumDueAmount(feeTerms);
            let dueAmountCount = dueAmountObj?.filteredTermsCount;
            const unpaidCount = await countUnpaidTerms(feeTerms);
            const totalCount = feeTerms.length;

//GET SUB FEE CATEGORY
            const subFeeCategoryDataVal = item.subFeeCategory;
            const feeCatId = subFeeCategoryDataVal.get('parentId');
            const feeCat = await FeeCategory.findOne({ id : feeCatId, deletedDate : null}).select('name');
            const feeDateCount = await FeeDate.countDocuments({
                subFeeCategoryId: subFeeCategoryDataVal.get('id'),
                deletedDate: null
            });
            let singleAmount = parseFloat(subFeeCategoryDataVal.get('amount'));

            let fineAmountValue = 0;
            let totalFine = 0;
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

                totalAmount = parseInt(totalCount) * singleAmount;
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
                    partialPayment = filteredTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa??0), 0);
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
                            feeTerms[j]['ta'] = parseFloat(singleAmount)??feeTerms[j].a;
                            feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa']??0) + parseFloat(feeTerms[j]['dia']??0));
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
                                        fineAmountValue = totalMonths * fineAmount;
                                        feeTerms[j]['f'] = parseFloat(fineAmountValue);
                                    } else {
                                        fineAmountValue = totalMonths * perTermFine;
                                        feeTerms[j]['f'] = parseFloat(fineAmountValue);
                                    }
                                    totalFine = totalFine + fineAmountValue;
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
                                    totalFine = totalFine + fineAmountValue;
                                }
                            }
                        }
                    } else {
                        for (let j = 0; j < feeTerms.length; j++) {
                            feeTerms[j]['ta'] = parseFloat(singleAmount)??feeTerms[j].a;
                            feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa']??0) + parseFloat(feeTerms[j]['dia']??0));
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
                                totalFine = totalFine + fineAmountValue;
                            }
                        }
                    }
                } else {
                    for (let j = 0; j < feeTerms.length; j++) {
                        feeTerms[j]['ta'] = parseFloat(singleAmount)??feeTerms[j].a;
                        feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa']??0) + parseFloat(feeTerms[j]['dia']??0));
                    }
                }

                result.push({
                    ta: totalAmount,
                    fa: fineAmount,
                    ufa: totalFine,
                    da: discountAmount,
                    pa: paidAmountVal,
                    ua: totalAmount - paidAmountVal
                })
            }
        }

        const ta = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.ta??0), 0);
        const pa = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa??0), 0);
        const fa = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa??0), 0);
        const ufa = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.ufa??0), 0);
        const da = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.da??0), 0);
        const ua = result.reduce((sum, item) => parseFloat(sum) + parseFloat(item.ua??0), 0);

        const resu = {
            ta,
            pa,
            fa,
            ufa,
            da,
            ua
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(resu, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.getFeeDataOld = async (req, res) => {
    try {

        const id = req.query.si;

        const student = await Student.findOne({ id : id, deletedDate : null }).select('id classId divisionId');
        const classId = student.classId;
        const divId = student.divisionId;
        //PAID STUDENTS
        const fields = 'id totalAmount amount subFeeCategoryId createdDate isPaid';
        const list = await FeeAllocation.find({
            $or: [
                { feeFor: '1' },
                { $and: [{ studentId: id }, { feeFor: '3' }] },
                { $and: [{ divisionId: divId }, { feeFor: '2' }] }
            ],
            deletedDate: null
        }).select(fields)
            .populate('feeCategory', 'name')
            .populate('subFeeCategory', 'name id')
            .populate('class', 'name')
            .populate('division', 'name')
            .populate('student', 'firstName middleName lastName')
            .exec();

        const feeCollections = await FeeCollection.find({ studentId : student.id, classId : classId, divisionId : divId, deletedDate : null }).select('id amount studentId');

        let totalAmount = 0;
        const studentData = await Student.findOne({ id : id }).populate('feeWaiverCategoryVal', 'id');
        const studentFeeWaiverCategory = studentData.feeWaiverCategoryVal?.get('id');
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;

        for (let i = 0; i < list.length; i++) {
            const item = list[i];

            const payment = await FeeCollection.find( { academicId : academicId, studentId : id, subFeeCategoryId : item.subFeeCategoryId, deletedDate : null }).select('id amount feeDateId');
            const amountSum = payment.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
            const feeDateIds = payment.map(item => item?.feeDateId);
            //GET FEE DATE LIST
            const feeDateQuery = {
                //id : {'$nin' : feeDateIds??[]},
                subFeeCategoryId : item.subFeeCategoryId,
                deletedDate : null
            }
            const feeDates = await FeeDate.find(feeDateQuery).select('id dueDate endDate amount');

            for (let j = 0; j < feeDates.length; j++) {
                const feeCollectionVal = await FeeCollection.find({ studentId : id, classId : classId, divisionId : divId, deletedDate : null, feeDateId : feeDates[j].id }).select('id amount feeDateId').populate('feeDate');
                const paidSum = feeCollectionVal.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
                let singleAmount = feeDates[j].amount;
                const singleAmountVal = feeDates[j].amount;
                if (paidSum) {
                    singleAmount = paidSum;
                }

                if (studentFeeWaiverCategory) {
                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                    const feeWaiver = await FeeWaiver.findOne({
                        subFeeCategoryId: item.subFeeCategoryId,
                        category: studentFeeWaiverCategory,
                        deletedDate: null
                    });
                    if (feeWaiver) {
                        const exemptionDeduction = feeWaiver.exemptionDeduction ?? '';
                        if (exemptionDeduction) {
                            if (exemptionDeduction !== 'Exemption') {
                                const deductionType = feeWaiver.deductionType;
                                const deductionAmount = feeWaiver.deductionAmount;
                                if (deductionType === 'Amount') {
                                    singleAmount = singleAmountVal - parseFloat(deductionAmount);
                                } else {
                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                    singleAmount = singleAmountVal - parseFloat(deductionAmountVal);
                                }
                            } else {

                            }
                        }
                    }
                }
                totalAmount = parseFloat(singleAmount) + parseFloat(totalAmount);
            }
        }

        const paidAmount = feeCollections.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            ta: totalAmount,
            pa: paidAmount,
            ua: totalAmount - paidAmount
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.feeListByStudent = async (req, res) => {
    try {

        const studentId = req.query.si;
        const student = await Student.findOne({ id : studentId }).select('divisionId classId');
        const subFeeCatId = req.query.sfc;
        const subFee = await FeeCategory.findOne({ id : subFeeCatId, deletedDate : null }).select('id feeType name');
        //GET DATE
        const dateList = await FeeDate.find({ subFeeCategoryId : subFee.id, deletedDate : null }).select('id amount dueDate endDate');
        const feeAllocations = await FeeAllocation.find({ $or: [
                { feeFor: '1' },
                { $and: [{ studentId: studentId }, { feeFor: '3' }] },
                { $and: [{ divisionId: student.divisionId }, { feeFor: '2' }] }
            ], subFeeCategoryId : subFee.id }).select('id feeFor');
        const totalCount = feeAllocations.length;

        let studentIds = [];

        const nestedArray = [
            studentIds
        ];
        const flattenedArray = nestedArray.flat(Infinity);
        const uniqueArray = [...new Set(flattenedArray)];

        let list = [];
        const classId = req.query.ci;
        const divisionId = req.query.di;
        const totalAmount = dateList.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);

        for (let i = 0; i < dateList.length; i++) {
            const feeCollections = await FeeCollection.findOne({ studentId : studentId, classId : classId, divisionId : divisionId, feeDateId : dateList[i].id }).select('paymentDate');
            let status = 'UNPAID';
            if (feeCollections) {
                status = 'PAID';
            }
            list.push({
                i: dateList[i].id,
                st: status,
                pd: feeCollections?.paymentDate??null,
                a: dateList[i].amount,
                dd: dateList[i].dueDate
            })
        }
        if (list) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                list,
                ta: totalAmount
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.receiptsByStudent = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let studentId = req.query.si;
        const student = await Student.findOne({ id : studentId }).select('_id');
        let academicId = req.query.ai;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }

        let limit = 0, skip = 0;
        let query = {
            academicId: academicId,
            orgId: orgId,
            deletedDate: null,
            'linkedStudent': student._id
        };

        if (req.query.l && parseInt(req.query.l, 10) > 0) {
            limit = parseInt(req.query.l, 10);
        }
        if (req.query.pn && parseInt(req.query.pn, 10) > 0 && limit > 0) {
            skip = (parseInt(req.query.pn, 10) - 1) * limit;
        }

        const fields = 'id receiptNumber amount paymentDate type fine discount';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await Payment.find(query)
            .select(fields)
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await Payment.countDocuments(query).exec();

        let result = list.map(item => ({
            i: item.id,
            r: item.receiptNumber ?? null,
            t: item.type ?? null,
            a: item.amount ?? 0,
            f: item.fine ?? 0,
            d: item.discount ?? 0,
            pd: item.paymentDate ?? ''
        }));


        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.feeCollectionForAppOld = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const classId = req.query.ci;
        const divId = req.query.di;
        const studentId = req.query.si;
        const subFeeId = req.params.id;

        const studentIdVal = studentId;
        let limit = 0, skip = 0;
        let query = { academicId: academicId, orgId: orgId, deletedDate: null, subFeeCategoryId : subFeeId, studentId : studentIdVal, classId : classId, divisionId : divId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id amount feeCategoryId subFeeCategoryId createdDate feeTerm';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const data = await FeeCollection.findOne(query)
            .select(fields)
            .populate('subFeeCategory', 'name id amount feeType type fineAmount fineIncrementIn days maxFineAmount')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        let feeTypes = [];
        let fineAmountValue = 0;
        const studentData = await Student.findOne({ id : studentIdVal }).populate('feeWaiverCategoryVal', 'id');
        const studentFeeWaiverCategory = studentData.feeWaiverCategoryVal?.get('id');
        const subFeeCategoryData = data.subFeeCategory;
        let singleAmount = subFeeCategoryData.get('amount');
        const subFeeCategoryId = subFeeCategoryData.get('id');
        const subFeeCategoryName = subFeeCategoryData.get('name');
        let singleAmountVal = singleAmount;

        if (data) {
            const feeTerm = data.feeTerm;
            for (let i = 0; i < feeTerm.length; i++) {

                if (studentFeeWaiverCategory) {
                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                    const feeWaiver = await FeeWaiver.findOne({
                        subFeeCategoryId: subFeeCategoryId,
                        category: studentFeeWaiverCategory,
                        deletedDate: null
                    });
                    if (feeWaiver) {
                        const exemptionDeduction = feeWaiver.exemptionDeduction ?? '';
                        if (exemptionDeduction) {
                            if (exemptionDeduction !== 'Exemption') {
                                const deductionType = feeWaiver.deductionType;
                                const deductionAmount = feeWaiver.deductionAmount;
                                if (deductionType === 'Amount') {
                                    singleAmount = singleAmountVal - parseFloat(deductionAmount);
                                } else {
                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                    singleAmount = singleAmountVal - parseFloat(deductionAmountVal);
                                }
                            } else {

                            }
                        }
                    }
                }

                const amount = singleAmount;
                const feeTermId = feeTerm[i].termId;
                const feeDate = await FeeDate.findOne({ id : feeTermId }).select('dueDate endDate');
                feeTypes.push({
                    i : feeTerm[i].id,
                    fdi : feeTerm[i].termId,
                    n : subFeeCategoryName,
                    dd : feeDate.dueDate,
                    ed : feeDate.endDate,
                    a : feeTerm[i].isPaid?singleAmount:amount,
                    pfa : feeTerm[i].fineAmount,
                    st: feeTerm[i].isPaid?'PAID':'UNPAID'
                })
            }

//GET FINE FROM SUB FEE CATEGORY
            const dt = new Date();
            let year = dt.getFullYear();
            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
            let day = ("0" + dt.getDate()).slice(-2);
            const todayDate = year + '-' + month + '-' + day;
            const dueFeeDates = await FeeDate.find({
                //id: {'$nin': feeDateIds ?? []},
                subFeeCategoryId: subFeeCategoryId,
                deletedDate: null,
                dueDate: {'$lt': todayDate}
            }).select('id dueDate amount');
            if (subFeeCategoryData) {
                const type = subFeeCategoryData.type;
                const fineAmount = subFeeCategoryData.fineAmount;
                const fineType = subFeeCategoryData.fineType;
                const fineIncrementIn = subFeeCategoryData.fineIncrementIn;
                const days = subFeeCategoryData.days;
                const maxFineAmount = subFeeCategoryData.maxFineAmount;

                let totalMonthVal = 0;
                if (fineType === 'Incremental') {
                    for (let j = 0; j < dueFeeDates.length; j++) {
                        const today = new Date(todayDate);
                        const perTerm = dueFeeDates[j].amount;
                        const perTermFine = fineAmount * perTerm / 100;
                        const dueDate = new Date(dueFeeDates[j].dueDate);
                        const yearDiff = today.getFullYear() - dueDate.getFullYear();
                        const monthDiff = today.getMonth() - dueDate.getMonth();
                        const totalMonths = yearDiff * 12 + monthDiff + 1;
                        totalMonthVal = totalMonths + totalMonthVal;
                        if (fineIncrementIn === 'Monthly') {
                            if (type === 'Amount') {
                                fineAmountValue = totalMonthVal * fineAmount;
                            } else {
                                fineAmountValue = totalMonthVal * perTermFine;
                            }
                        } else {
                            const dueDate = new Date(dueFeeDates[j].dueDate);
                            const todayDate = new Date(today);
                            const diffInTime = todayDate - dueDate;
                            const diffInDays = Math.floor(diffInTime / (1000 * 60 * 60 * 24));
                            let interval = parseInt(diffInDays) / parseInt(days) + 1;
                            interval = parseInt(interval);
                            if (type === 'Amount') {
                                let fineTotal = interval * fineAmount;
                                if (fineTotal > maxFineAmount) {
                                    fineTotal = maxFineAmount;
                                }
                                fineAmountValue = parseFloat(fineAmountValue) + parseFloat(fineTotal);
                            } else {
                                let fineTotal = interval * perTermFine;
                                if (fineTotal > maxFineAmount) {
                                    fineTotal = maxFineAmount;
                                }
                                fineAmountValue = parseFloat(fineAmountValue) + parseFloat(fineTotal);
                            }
                        }
                    }
                } else {
                    for (let j = 0; j < dueFeeDates.length; j++) {
                        const today = new Date(todayDate);
                        const perTerm = dueFeeDates[j].amount;
                        const perTermFine = fineAmount * perTerm / 100;
                        const dueDate = new Date(dueFeeDates[j].dueDate);
                        const yearDiff = today.getFullYear() - dueDate.getFullYear();
                        const monthDiff = today.getMonth() - dueDate.getMonth();
                        const totalMonths = yearDiff * 12 + monthDiff + 1;
                        totalMonthVal = totalMonths + totalMonthVal;
                        if (type === 'Amount') {
                            fineAmountValue = dueFeeDates.length * fineAmount;
                        } else {
                            fineAmountValue = dueFeeDates.length * perTermFine;
                        }
                    }
                }
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(feeTypes, { totalItems : 8, fa : fineAmountValue }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}


exports.feeCollectionForApp = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const classId = req.query.ci;
        const divId = req.query.di;
        const studentId = req.query.si;
        const subFeeId = req.params.id;

        const studentIdVal = studentId;
        let limit = 0, skip = 0;
        let query = { academicId: academicId, orgId: orgId, deletedDate: null, subFeeCategoryId : subFeeId, studentId : studentIdVal, classId : classId, divisionId : divId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id amount feeCategoryId subFeeCategoryId createdDate feeTerm';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const data = await FeeCollection.findOne(query)
            .select(fields)
            .populate('subFeeCategory', 'name id amount feeType type fineAmount fineIncrementIn days maxFineAmount')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        let feeTypes = [];
        let feeTerms = [];
        let fineAmountValue = 0;
        const studentData = await Student.findOne({ id : studentIdVal }).populate('feeWaiverCategoryVal', 'id');
        const studentFeeWaiverCategory = studentData.feeWaiverCategoryVal?.get('id');

        if (data) {
            const subFeeCategoryData = data.subFeeCategory;
            let singleAmount = parseFloat(subFeeCategoryData.get('amount'));
            let singleAmountVal = singleAmount;
            const subFeeCategoryId = subFeeCategoryData.get('id');
            const subFeeCategoryName = subFeeCategoryData.get('name');
            const feeWaiverVal = studentData.feeWaiverCategory;
            const feeWaiver = await FeeWaiver.findOne({
                subFeeCategoryId: subFeeCategoryId,
                category: feeWaiverVal,
                deletedDate: null
            });

            const feeTerm = data.feeTerm;
            for (let p = 0; p < feeTerm.length; p++) {
                const feeDate = await FeeDate.findOne({ id : feeTerm[p].termId });
                feeTerms.push({
                    i: feeTerm[p].id,
                    cid: data.id,
                    fdi: feeDate.id,
                    n: subFeeCategoryName,
                    dd: feeTerm[p].dueDate,
                    ed: feeDate.endDate,
                    a: feeTerm[p].amount ?? 0,
                    st: feeTerm[p].isPaid ? 'PAID':'UNPAID',
                    dia: feeTerm[p].discountAmount ?? 0,
                    ifp: feeTerm[p].isFinePaid ?? false,
                    fa: feeTerm[p].fineAmount ?? 0,
                    pa: parseFloat(feeTerm[p].paidAmount || 0) - parseFloat(feeTerm[p].discountAmount || 0)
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
            const feeCatId = subFeeCategoryData.get('parentId');
            const feeCat = await FeeCategory.findOne({id: feeCatId, deletedDate: null}).select('name');
            const feeDateCount = await FeeDate.countDocuments({
                subFeeCategoryId: subFeeCategoryData.get('id'),
                deletedDate: null
            });

            let fineAmountValue = 0;
            if (subFeeCategoryData) {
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
                dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
                // Filter data where dueDate is greater than today and isPaid is false
                const dueFeeDates = feeTerms.filter(item => {
                    return item.dd < todayDate && item.ip === false && item.ifp !== true;
                });

//GET FINE FROM SUB FEE CATEGORY
                const subFeeCategoryData = await FeeCategory.findOne({
                    id: subFeeCategoryId,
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

                feeTypes.push({
                    feeTerms
                })
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(feeTerms, { totalItems : 8, fa : fineAmountValue }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

//APP
exports.addPayment = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        //let amount = req.body.a??'1';
        let amount = 0;
        let totalAmount = 0;
        let amountValue = 0;
        const schoolId = '65b0e6193e9f76a9694d84a9';
        const dataVal = req.body.d;
        const sign = 'eyJhbGciOiJIUzI1NiJ9.eyJzY2hvb2xfaWQiOiI2NWIwZTYxOTNlOWY3NmE5Njk0ZDg0YTkiLCJhbW91bnQiOiIxIiwiY2FsbGJhY2tfdXJsIjoiaHR0cHM6Ly9nb29nbGUuY29tIn0.rI7Y7mxDO1Nl7HNUGAw-YouLZe2c3P1UR5uOCrCA33U';
        const axios = require('axios');
        const bearerToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0cnVzdGVlSWQiOiI2NWIwZTU1MmRkMzE5NTBhOWI0MWM1YmEiLCJJbmRleE9mQXBpS2V5Ijo2LCJpYXQiOjE3MTE2MjIyNzAsImV4cCI6MTc0MzE3OTg3MH0.Rye77Dp59GGxwCmwWekJHRj6edXWJnff9finjMhxKuw';

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const studentId = req.body.si;
        const studentData = await Student.findOne({ id : studentId }).select('feeWaiverCategory classId divisionId');

        let feeTypes = [];
        let feeTerms = [];
        let dueAmount = 0;

        for (let i = 0; i < dataVal.length; i++) {
            const amountVal = dataVal[i].a;
            const fine = dataVal[i].f;
            const discount = dataVal[i].d ?? 0;
            if (amountVal > 0) {
                amountValue = totalAmount + amountVal;
                amount = parseFloat(amount) + amountValue;
            } else {
                const subFeeCategoryId = dataVal[i].sfc;
                const subFeeCategory = await FeeCategory.findOne({ id : subFeeCategoryId }).select('id name parentId amount');

                for (let i = 0; i < dataVal.length; i++) {
                    const feeTermsArray = dataVal[i].ft;

                    for (let p = 0; p < feeTermsArray.length; p++) {
                        const currentFeeTerm = feeTermsArray[p];

                        // Fetch FeeDate by feeTerm ID
                        const feeDate = await FeeDate.findOne({ id: currentFeeTerm.ti });
                        if (!feeDate) {
                            console.error(`No FeeDate found for ID: ${currentFeeTerm.ti}`);
                            continue;
                        }

                        // Fetch payment details for the specific student and fee term
                        const payment = await FeeCollection.findOne({
                            id: dataVal[i].i,
                            studentId: studentId,
                            deletedDate: null
                        }).select('id feeTerm');

                        // Find the matching feeTerm in the payment's feeTerm list
                        const matchingFeeTerm = payment.feeTerm.find(term => term.id === currentFeeTerm.i);

                        if (matchingFeeTerm) {
                            feeTerms.push({
                                i: currentFeeTerm.i,
                                fdi: feeDate.id,
                                n: subFeeCategory.name,
                                dd: matchingFeeTerm.dueDate || null,
                                ed: feeDate.endDate || null,
                                a: matchingFeeTerm.amount || 0,
                                st: matchingFeeTerm.isPaid ? 'PAID' : 'UNPAID',
                                dia: matchingFeeTerm.discountAmount || 0,
                                ifp: matchingFeeTerm.isFinePaid || false,
                                fa: matchingFeeTerm.fineAmount || 0,
                                f: 0, // Assuming 'f' is a fixed value or has a default
                                pa: parseFloat(matchingFeeTerm.paidAmount || 0) - parseFloat(matchingFeeTerm.discountAmount || 0)
                            });
                        }
                    }
                }

                const feeWaiverVal = studentData.feeWaiverCategory;
                const feeWaiver = await FeeWaiver.findOne({
                    subFeeCategoryId: subFeeCategoryId,
                    category: feeWaiverVal,
                    deletedDate: null
                });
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
                const feeCatId = subFeeCategory.parentId;
                const feeCat = await FeeCategory.findOne({id: feeCatId, deletedDate: null}).select('name');
                const feeDateCount = await FeeDate.countDocuments({
                    subFeeCategoryId: subFeeCategory.id,
                    deletedDate: null
                });
                let singleAmount = parseFloat(subFeeCategory.amount);

                let fineAmountValue = 0;
                if (subFeeCategory) {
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
                    dueAmount = parseFloat(singleDueAmount) - parseFloat(partialPayment);
                    // Filter data where dueDate is greater than today and isPaid is false
                    const dueFeeDates = feeTerms.filter(item => {
                        return item.dd < todayDate && item.ip === false && item.ifp !== true;
                    });

//GET FINE FROM SUB FEE CATEGORY
                    const subFeeCategoryData = await FeeCategory.findOne({
                        id: subFeeCategoryId,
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
                                            feeTerms[j]['f'] = parseFloat(fineAmountValue)??0;
                                        } else {
                                            //fineAmountValue = totalMonthVal * perTermFine;
                                            fineAmountValue = totalMonths * perTermFine;
                                            feeTerms[j]['f'] = parseFloat(fineAmountValue)??0;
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
                                            feeTerms[j]['f'] = parseFloat(fineTotal)??0;
                                            fineAmountValue = parseFloat(fineAmountValue) + parseFloat(fineTotal);
                                        } else {
                                            let fineTotal = interval * perTermFine;
                                            if (fineTotal > maxFineAmount) {
                                                fineTotal = maxFineAmount;
                                            }
                                            feeTerms[j]['f'] = parseFloat(fineTotal)??0;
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
                                        feeTerms[j]['f'] = parseFloat(fineAmount)??0;
                                        fineAmountValue = dueFeeDates.length * fineAmount;
                                    } else {
                                        feeTerms[j]['f'] = parseFloat(perTermFine)??0;
                                        fineAmountValue = dueFeeDates.length * perTermFine;
                                    }
                                }
                            }
                        }
                    } else {
                        for (let j = 0; j < feeTerms.length; j++) {
                            feeTerms[j]['ta'] = parseFloat(singleAmount) ?? feeTerms[j].a;
                            feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) || 0 - (parseFloat(feeTerms[j]['pa'] ?? 0) + parseFloat(feeTerms[j]['dia'] ?? 0));
                        }
                    }

                    feeTypes.push({
                        feeTerms
                    })
                }
            }
        }
        let unpaidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.ua??0), 0);
        let unpaidFineSum = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.f??0), 0);

        amount = parseFloat(unpaidAmount) + parseFloat(unpaidFineSum);

        const data = {
            "school_id": schoolId,
            "amount": 1,
            "callback_url": "https://google.com",
            "sign": sign
        };

        axios.post('https://dev-vanilla.edviron.com/erp/create-collect-request', data, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': bearerToken,
            }
        })
            .then(response => {
                console.log('Response:', response.data);
                return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                    cri : response.data.collect_request_id,
                    a : amount,
                    d: dataVal
                }));
            })
            .catch(error => {
                console.error('Error:', error.response ? error.response.data : error.message);
            });

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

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
