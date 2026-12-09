
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const { isTeacher } = require('../../modules/f12-node-user-app/utils/util');
const FeeCategory = require('../../models/FeeCategory');
const FeeWaiver = require('../../models/FeeWaiver');
const FeeWaiverCategory = require('../../models/FeeWaiverCategory');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const { getLatestAcademicYear } = require('../library/base');
const logger = new Logger(process.env.LOG_LEVEL);

exports.addItem = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const feeCategoryId = req.body.fci;
        const subFeeCategoryId = req.body.sfci.split(',');
        const feeCat = await FeeCategory.findOne({ id : feeCategoryId, deletedDate : null, isActive : true }).select('id _id');

        const feeWaiver = await FeeWaiver.findOne({
            feeCategoryId : feeCategoryId,
            subFeeCategoryId : {'$in' : subFeeCategoryId},
            exemptionDeduction : req.body.ed,
            categoryGender: req.body.cg,
            category: req.body.c,
            gender: req.body.g,
            deductionType: req.body.dt,
            deletedDate : null }
        ).select('id');
        if (feeWaiver) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("DuplicateEntry", "Duplicate Entry"));
        }
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;

        for (let i = 0;  i< subFeeCategoryId.length; i++) {
            const subFeeCat = await FeeCategory.findOne({ id : subFeeCategoryId[i], deletedDate : null, isActive : true }).select('id _id');
            const itemReq = new FeeWaiver({
                id: getUuid(),
                orgId: req.user.orgId,
                academicId: academicId,
                feeCategoryId: feeCat.id,
                feeCategory: feeCat?._id,
                subFeeCategoryId: subFeeCat.id,
                subFeeCategory: subFeeCat._id,
                exemptionDeduction: req.body.ed,
                categoryGender: req.body.cg,
                category: req.body.c,
                gender: req.body.g,
                deductionType: req.body.dt,
                deductionAmount: req.body.da,
                deletedDate: null,
                createdBy: req.user.id,
                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
            });
            const savedItem = await itemReq.save();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee Waiver has been created successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewItem", exception.message));
    }

}

exports.getList = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '', query = { orgId: orgId, academicId : academicId };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            const searchString = req.query.s.trim();
            const subFee = await FeeCategory.find({
                name: { $regex: new RegExp(searchString, 'i') },  // Correct use of $regex
                deletedDate: null,
                orgId: orgId,
                academicId: academicId
            }).select('id');  // Correct 'id' field selection to '_id'
            const subFeeIds = subFee.map(item => item.id);
            query.subFeeCategoryId = { '$in' : subFeeIds };
        }
        if (req.query.t) {
            switch (req.query.t) {
                case '1':
                    const subFeeId = req.query.sfci;
                    query.subFeeCategoryId = subFeeId;
                    break;
                case '2':
                    query.exemptionDeduction = 'Exemption';
                    break;
                case '3':
                    query.exemptionDeduction = 'Deduction';
                    break;
                case '4':
                    const category = req.query.c;
                    query.category = category;
                    break;
                case '5':
                    const gender = req.query.g;
                    query.gender = gender;
                    break;

            }
        }

        query.deletedDate = {'$eq': null};
        let result = [];
        let totalItems = 0;

        const fields = 'id exemptionDeduction categoryGender category gender deductionType deductionAmount';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = {createdDate: -1};
        const list = await FeeWaiver.find(query).select(fields).populate('subFeeCategory', 'name').sort(order).limit(limit).skip(skip).exec();
        totalItems = await FeeWaiver.countDocuments(query).exec();
        for (let i = 0; i < list.length; i++) {
            const category = list[i].category??'';
            let categoryName = '';
            if (category) {
                const categoryData = await FeeWaiverCategory.findOne({ id : category }).select('name');
                categoryName = categoryData?.name;
            }
            result.push({
                i: list[i].id,
                sfc: list[i].subFeeCategory?.get('name'),
                ed: list[i].exemptionDeduction,
                cg: list[i].categoryGender??null,
                c: categoryName??null,
                g: list[i].gender??null,
                dt: list[i].deductionType??null,
                da: list[i].deductionAmount??null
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

exports.view = async (req, res) => {
    try {

        const fields = 'id exemptionDeduction categoryGender category gender deductionType deductionAmount';
        const item = await FeeWaiver.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                sfc: item.subFeeCategory?.get('name'),
                ed: item.exemptionDeduction,
                cg: item.categoryGender,
                c: item.category,
                g: item.gender,
                dt: item.deductionType,
                da: item.deductionAmount
            }));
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
        const updatedItem = await FeeWaiver.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Item deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}
