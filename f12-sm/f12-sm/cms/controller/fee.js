
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const FeeAllocation = require('../../models/FeeAllocation');
const FeeCategory = require('../../models/FeeCategory');
const Class = require('../../models/Class');
const Division = require('../../models/Division');
const Student = require('../../models/Student');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const {getLatestAcademicYear} = require("../library/base");
const FeeDate = require("../../models/FeeDate");
const FeeCollection = require("../../models/FeeCollection");
const logger = new Logger(process.env.LOG_LEVEL);

exports.allocateFee = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const feeCat = await FeeCategory.findOne({ id : req.body.fc, deletedDate : null }).select('id _id');
        const subFeeCat = await FeeCategory.findOne({ id : req.body.sfc, deletedDate : null }).select('id _id amount totalAmount');
        const feeTerms = await FeeDate.find({ subFeeCategoryId : subFeeCat.id, deletedDate : null }).select('id _id startDate amount dueDate');
        let feeTerm = [];
        for (let i = 0; i < feeTerms.length; i++) {
            feeTerm.push({
                id : getUuid(),
                termId: feeTerms[i].id,
                dueDate: feeTerms[i].dueDate,
                amount: feeTerms[i].amount,
                isPaid: false,
                isFinePaid: false,
                paidAmount: 0
            })
        }
        const feeFor = req.body.ff;
        let classId = '';
        let divisionId = '';
        let studentId = '';
        let divisions = [];
        let classData = {};
        let feeForVal = '';

        switch (feeFor) {
            case '1':
                // ALL BATCHES: GET ALL CLASSES AND BATCHES
                const classes = await Class.find({
                    academicId: academicId,
                    orgId: orgId,
                    deletedDate: null
                }).select('id');

                classId = classes.map(item => item.id);

                divisions = await Division.find({
                    deletedDate: null,
                    classId: {'$in': classId}
                }).select('id');

                divisionId = divisions.map(item => item.id);
                feeForVal = 'All Batches';
                const saveReq = new FeeAllocation({
                    id: getUuid(),
                    orgId: orgId,
                    academicId: academicId,
                    feeFor: req.body.ff,
                    feeForVal: feeForVal,
                    amount: subFeeCat.totalAmount,
                    feeCategory: feeCat._id,
                    feeCategoryId: feeCat.id,
                    subFeeCategory: subFeeCat._id,
                    subFeeCategoryId: subFeeCat.id,
                    classId: classId.join(','),
                    divisionId: divisionId.join(','),
                    studentId: studentId,
                    isActive: true,
                    deletedDate: null,
                    createdBy: req.user.id,
                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                });
                const savedItem = await saveReq.save();
                //SAVE TO FEE COLLECTION
                const students = await Student.find({ isActive : true, divisionId : {'$in' : divisionId}, deletedDate : null }).select('id _id classId divisionId').populate('feeWaiverCategoryVal', '_id id');
                for (let i = 0; i < students.length; i++) {
                    const feeWaiver = students[i].feeWaiverCategoryVal;
                    const saveCollection = new FeeCollection({
                        id: getUuid(),
                        orgId: orgId,
                        academicId: academicId,
                        subFeeCategory: subFeeCat._id,
                        subFeeCategoryId: subFeeCat.id,
                        feeCategoryId: feeCat.id,
                        feeWaiverCategory: feeWaiver?.get('_id'),
                        feeWaiverCategoryId: feeWaiver?.get('id'),
                        feeAllocation: savedItem._id,
                        feeTerm: feeTerm,
                        classId: students[i].classId,
                        divisionId: students[i].divisionId,
                        studentId: students[i].id,
                        student: students[i]._id,
                        isActive: true,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    });
                    const savedColItem = await saveCollection.save();
                }
                break;

            case '2':
                //SELECTED BATCH
                classId = req.body.c;
                classData = await Class.findOne({
                    id: classId,
                    deletedDate: null
                }).select('_id');

                divisionId =  req.body.d.split(',');
                feeForVal = 'Selected batch';
                for (let i = 0; i < divisionId.length; i++) {
                    const divData = await Division.findOne({
                        id: divisionId[i],
                        deletedDate: null
                    }).select('_id');
                    const saveReq = new FeeAllocation({
                        id: getUuid(),
                        orgId: orgId,
                        academicId: academicId,
                        feeFor: req.body.ff,
                        feeForVal: feeForVal,
                        amount: subFeeCat.totalAmount,
                        feeCategory: feeCat._id,
                        feeCategoryId: feeCat.id,
                        subFeeCategory: subFeeCat._id,
                        subFeeCategoryId: subFeeCat.id,
                        classId: classId,
                        class: classData._id,
                        divisionId: divisionId[i],
                        division: divData._id,
                        studentId: studentId,
                        isActive: true,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    });
                    const savedItem = await saveReq.save();
                    //SAVE TO FEE COLLECTION
                    const students = await Student.find({ isActive : true, divisionId : divisionId[i], deletedDate : null }).select('id _id classId divisionId').populate('feeWaiverCategoryVal', '_id id');
                    for (let i = 0; i < students.length; i++) {
                        const feeWaiver = students[i].feeWaiverCategoryVal;
                        const saveCollection = new FeeCollection({
                            id: getUuid(),
                            orgId: orgId,
                            academicId: academicId,
                            subFeeCategory: subFeeCat._id,
                            subFeeCategoryId: subFeeCat.id,
                            feeCategoryId: feeCat.id,
                            feeWaiverCategory: feeWaiver?.get('_id'),
                            feeWaiverCategoryId: feeWaiver?.get('id'),
                            feeAllocation: savedItem._id,
                            feeTerm: feeTerm,
                            classId: students[i].classId,
                            divisionId: students[i].divisionId,
                            studentId: students[i].id,
                            student: students[i]._id,
                            isActive: true,
                            deletedDate: null,
                            createdBy: req.user.id,
                            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                        });
                        const savedColItem = await saveCollection.save();
                    }
                }
                break;

            case '3':
                // STUDENT IN A BATCH: GET SPECIFIC STUDENT
                classId = req.body.c;
                divisionId = req.body.d;
                classData = await Class.findOne({
                    id: classId,
                    deletedDate: null
                }).select('_id');
                const divData = await Division.findOne({
                    id: divisionId,
                    deletedDate: null
                }).select('_id');
                studentId = req.body.s.split(',');
                feeForVal = 'Student in a batch';
                for (let i = 0; i < studentId.length; i++) {
                    const studentData = await Student.findOne({
                        id: studentId[i],
                        deletedDate: null
                    }).select('_id id classId divisionId').populate('feeWaiverCategoryVal', '_id id');
                    const saveReq = new FeeAllocation({
                        id: getUuid(),
                        orgId: orgId,
                        academicId: academicId,
                        feeFor: req.body.ff,
                        feeForVal: feeForVal,
                        amount: subFeeCat.totalAmount,
                        feeCategory: feeCat._id,
                        feeCategoryId: feeCat.id,
                        subFeeCategory: subFeeCat._id,
                        subFeeCategoryId: subFeeCat.id,
                        classId: classId,
                        class: classData._id,
                        divisionId: divisionId,
                        division: divData._id,
                        studentId: studentId[i],
                        student: studentData._id,
                        isActive: true,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    });
                    const savedItem = await saveReq.save();

                    //SAVE FEE COLLECTION
                    const feeWaiver = studentData.feeWaiverCategoryVal;
                    const saveCollection = new FeeCollection({
                        id: getUuid(),
                        orgId: orgId,
                        academicId: academicId,
                        subFeeCategory: subFeeCat._id,
                        subFeeCategoryId: subFeeCat.id,
                        feeCategoryId: feeCat.id,
                        feeWaiverCategory: feeWaiver?.get('_id'),
                        feeWaiverCategoryId: feeWaiver?.get('id'),
                        feeAllocation: savedItem._id,
                        feeTerm: feeTerm,
                        classId: studentData.classId,
                        divisionId: studentData.divisionId,
                        studentId: studentData.id,
                        student: studentData._id,
                        isActive: true,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    });
                    const savedColItem = await saveCollection.save();
                }
                break;

            default:
                throw new Error('Invalid feeFor value');
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee has been allocated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }

}

exports.feeForList = async (req, res) => {
    try {

        let result = [];
        result.push({
            '1' : 'All Batches',
            '2' : 'Selected Batch',
            '3' : 'Student in a batch'
    })
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.feeAllocations = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '';
        let query = { academicId: academicId, orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id amount feeForVal createdDate';
        const order = { createdDate: -1 };

        if (req.query.s && req.query.s.trim()) {
            searchString = req.query.s.trim();
            //GET SUB CATEGORY IDS FROM FEE CATEGORY TABLE
            const subFee = await FeeCategory.find({name: new RegExp(searchString, 'i')}).select('id');
            const subFeeIds = subFee.map(item => item.id);
            //GET STUDENT IDS FROM STUDENT TABLE
            const student = await Student.find({
                isActive : true,
                $or: [
                    { firstName: new RegExp(searchString, 'i') },
                    { middleName: new RegExp(searchString, 'i') },
                    { lastName: new RegExp(searchString, 'i') }
                ]
            }).select('id');

            const studentIds = student.map(item => item.id);
            query.$or = [{subFeeCategoryId: { '$in' : subFeeIds}}, {studentId: { '$in' : studentIds}}];
        }
        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await FeeAllocation.find(query)
            .select(fields)
            .populate('feeCategory', 'name')
            .populate('subFeeCategory', 'name')
            .populate('class', 'name')
            .populate('division', 'name')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await FeeAllocation.countDocuments(query).exec();

        const result = list.map(item => ({
            i: item.id,
            fc: item.feeCategory?.name || '',
            sfc: item.subFeeCategory?.name || '',
            a: item.amount,
            ff: item.feeForVal,
            c: item.class?.name || '',
            d: item.division?.name || '',
            s: [item.student?.firstName, item.student?.middleName, item.student?.lastName].filter(Boolean).join(' '),
            cd: item.createdDate
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.allocationReport = async (req, res) => {
    try {

        const type = req.query.t;
        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '';
        let query = { academicId: academicId, orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        switch (type) {
            case '1':
                const subFeeCategory = req.query.sfc;
                query.feeCategoryId = subFeeCategory;
                break;
            case '2':
                const classId = req.query.ci;
                const divisionId = req.query.di;
                query.classId = classId;
                query.divisionId = {$regex: new RegExp(`(^|,)${divisionId}(,|$)`)};
                break;
            case '3':
                const studentId = req.query.si;
                query.studentId = studentId;
                break;
        }
        const fields = 'id amount feeForVal createdDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await FeeAllocation.find(query)
            .select(fields)
            .populate('subFeeCategory', 'name feeType')
            .populate('feeCategory', 'name')
            .populate('class', 'name')
            .populate('division', 'name')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await FeeAllocation.countDocuments(query).exec();

        const result = list.map(item => ({
            i: item.id,
            ff: item.feeForVal,
            c: item.class?.name || '',
            d: item.division?.name || '',
            fc: item.feeCategory?.name || '',
            sfc: item.subFeeCategory?.name || '',
            s: [item.student?.firstName, item.student?.middleName, item.student?.lastName].filter(Boolean).join(' '),
            a: item.amount,
            ft: item.subFeeCategory?.feeType
        }));

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.viewFeeAllocation = async (req, res) => {
    try {

        const fields = 'id amount feeForVal createdDate';
        const item = await FeeAllocation.findOne({ id : req.params.id, deletedDate : null })
            .select(fields)
            .populate('feeCategory', 'name')
            .populate('subFeeCategory', 'name')
            .populate('class', 'name')
            .populate('division', 'name')
            .populate('student', 'firstName middleName lastName')
            .exec();
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                fc: item.feeCategory?.name || '',
                sfc: item.subFeeCategory?.name || '',
                a: item.amount,
                ff: item.feeForVal,
                c: item.class?.name || '',
                d: item.division?.name || '',
                s: [item.student?.firstName, item.student?.middleName, item.student?.lastName].filter(Boolean).join(' '),
                cd: item.createdDate
            }));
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
        const updatedItem = await Academics.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Academics status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Academics does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteFeeAllocation = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await FeeAllocation.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            //GET FEE COLLECTION
            const feeCollections = await FeeCollection.find({ feeAllocation : updatedItem._id, deletedDate : null }).select('id');
            const feeCollectionIds = feeCollections.map(item => item.id);
            await FeeCollection.findOneAndUpdate({ id: {'$in' : feeCollectionIds } }, { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec()
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Fee allocation deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.studentsForQuickPayment = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '';
        let query = { academicId: academicId, orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const subFeeIds = req.query.sfc;
        const classId = req.query.ci;
        const divisionId = req.query.di;
        const feeDateId = req.query.fdi;
        query.subFeeCategoryId = [subFeeIds];
        const fields = 'id amount feeForVal feeFor classId divisionId studentId createdDate';
        const order = { createdDate: -1 };

        query.$or = [
            {feeFor : '1'},
            {$and: [{divisionId: divisionId}, {feeFor: '2'}]},
            {$and: [{classId: classId}, {divisionId: divisionId}, {feeFor: '3'}]},
        ];
        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);
        let result = [];
        const list = await FeeAllocation.find(query)
            .select(fields)
            .populate('student', 'firstName middleName lastName regNo')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();
        let studentList = [];
        const totalItems = await FeeAllocation.countDocuments(query).exec();

        for (let i = 0; i < list.length; i++) {
            const feeFor = list[i].feeFor;
            const studentId = list[i].studentId;
            let students = [];
            let classId = '';
            let divisionId = '';

            switch (feeFor) {
                case '1':
                    // ALL BATCHES: GET ALL CLASSES AND BATCHES
                    const classes = await Class.find({
                        academicId: academicId,
                        orgId: orgId,
                        deletedDate: null
                    }).select('id');

                    classId = classes.map(item => item.id);
                    const divisions = await Division.find({
                        deletedDate: null,
                        classId: {'$in': classId}
                    }).select('id');
                    divisionId = divisions.map(item => item.id);

                    //GET STUDENTS BY DIVISION IDS
                    students = await Student.find({
                        isActive : true,
                        orgId: orgId,
                        academicYearId: academicId,
                        divisionId: {'$in': divisionId}
                    }).select('id regNo firstName middleName lastName');
                    break;

                case '2':
                    classId = list[i].classId;
                    divisionId = list[i].divisionId;

                    //GET STUDENTS BY DIVISION ID
                    students = await Student.find({
                        isActive : true,
                        orgId: orgId,
                        academicYearId: academicId,
                        divisionId: divisionId
                    }).select('id regNo firstName middleName lastName');
                    break;

                case '3':
                    // SINGLE STUDENT
                    classId = list[i].classId;
                    divisionId = list[i].divisionId;

                    //GET STUDENTS BY DIVISION IDS AND STUDENT ID
                    students = await Student.find({
                        isActive : true,
                        orgId: orgId,
                        academicYearId: academicId,
                        divisionId: divisionId,
                        studentId: studentId
                    }).select('id regNo firstName middleName lastName');
                    break;
            }

            // Combine the arrays
            studentList = studentList.concat(students);
        }
        for (let j = 0; j < studentList.length; j++) {
            let studentId = studentList[j].id;
            let totalFine = 0;

            if (studentId) {
                const feeDateVal = await FeeDate.findOne({id: feeDateId, deletedDate: null}).select('amount');
                const feeCollectionData = await FeeCollection.find({
                    deletedDate: null,
                    studentId: studentId,
                    //academicId: academicId,
                    feeDateId: feeDateId
                }).select('id amount fine');
                let paidAmount = 0;
                let totalAmount = feeDateVal.amount??0;
                let unPaidAmount = totalAmount;
                let fine = 0;
                for (let k = 0; k < feeCollectionData.length; k++) {
                    if (feeCollectionData) {
                        paidAmount = parseFloat(paidAmount) + parseFloat(feeCollectionData[k].amount);
                        totalFine = parseFloat(totalFine) + parseFloat(feeCollectionData.fine??0);
                    }
                }
                unPaidAmount = parseFloat(totalAmount) - parseFloat(paidAmount);
                unPaidAmount = parseFloat(unPaidAmount) + parseFloat(totalFine);

                if (unPaidAmount > 0) {
                    result.push({
                        i: studentList[j].id,
                        si: studentList[j].id,
                        rn: studentList[j].regNo,
                        a: unPaidAmount,
                        f: fine,
                        ta: totalAmount,
                        s: [studentList[j]?.firstName, studentList[j]?.middleName, studentList[j]?.lastName].filter(Boolean).join(' ')
                    })
                }
            }
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.quickPaymentReport = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '';

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const subFeeIds = req.query.sfc;
        const classId = req.query.ci;
        const divisionId = req.query.di;
        const feeDateId = req.query.fdi;
        const query = {
            academicId: academicId,
            orgId: orgId,
            deletedDate: null,
            classId : classId,
            divisionId : divisionId,
            feeDateId : feeDateId,
            isQuick : true
        };

        const fields = 'id amount fine discount paymentDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);
        let result = [];
        const list = await FeeCollection.find(query)
            .select(fields)
            .populate('student', 'firstName middleName lastName regNo')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();
        const totalItems = await FeeCollection.countDocuments(query).exec();

        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                rn: list[i].student.regNo,
                s: [list[i].student?.firstName, list[i].student?.middleName, list[i].student?.lastName].filter(Boolean).join(' '),
                a: list[i].amount,
                pd: list[i].paymentDate,
                f: list[i].fine
            })
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}
