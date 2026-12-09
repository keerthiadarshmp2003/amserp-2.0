
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const FeeCategory = require('../../models/FeeCategory');
const Payment = require('../../modules/f12-node-organization-app/models/Payment');
const FeeDate = require('../../models/FeeDate');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const { getLatestAcademicYear } = require('../library/base');
const logger = new Logger(process.env.LOG_LEVEL);

exports.addFeeCategory = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const feeCategoryId = req.body.fci;
        const feeType = req.body.ft;
        const amount = req.body.a;
        const feeCat = await FeeCategory.findOne({ id : feeCategoryId, deletedDate : null, isActive : true }).select('_id');
        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;

        const itemReq = new FeeCategory({
            id: getUuid(),
            orgId: req.user.orgId,
            academicId: academicId,
            name: req.body.n,
            receiptNoPrefix: req.body.rnp,
            group: req.body.g,
            parentId: req.body.fci,
            feeCategory: feeCat?._id,
            description: req.body.d,
            amount: req.body.a,
            feeType: req.body.ft,
            isActive: req.body.ia??true,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        const savedItem = await itemReq.save();

        //IF SUB CATEGORY, SAVE FEE DATES
        if (feeCategoryId) {
            let dateArr = [];
            const dates = req.body.da;
            for (let i = 0; i < dates.length; i++) {
                if (dates[i].sd) {
                    dateArr.push({
                        id: getUuid(),
                        orgId: req.user.orgId,
                        academicId: academicData.id,
                        subFeeCategory: savedItem._id,
                        subFeeCategoryId: savedItem.id,
                        startDate: dates[i].sd,
                        dueDate: dates[i].dd,
                        endDate: dates[i].ed,
                        amount: amount,
                        deletedDate: null,
                        createdBy: req.user.id,
                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                    })
                }
            }

            if (dateArr.length > 0) {
                await FeeDate.insertMany(dateArr);
                let totalAmount = dateArr.length * amount;
                await FeeCategory.findOneAndUpdate({ id: savedItem.id }, {$set: {totalAmount : totalAmount}}, {
                    new: true,
                    upsert: false,
                    useFindAndModify: false
                }).exec();
            }
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee Category has been created successfully",
            i: savedItem.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewItem", exception.message));
    }

}

exports.getFeeCategory = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { orgId: req.user.orgId };

        const feeCatId = req.query.fci;
        const type = req.query.t;
        const isFine = req.query.if;
        if (feeCatId) {
            query.parentId = feeCatId;
        } else {
            if (type) {
                query.parentId = { '$ne' : null};
            } else {
                query.parentId = null;
            }
        }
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
        if (req.query.fci) {
            query.parentId = req.query.fci;
        }
        if (isFine) {
            query.isFineAdded = { '$ne' : true };
        }

        query.deletedDate = {'$eq': null};
        let result = [];
        let totalItems = 0;

        const fields = 'id name receiptNoPrefix amount group feeType createdDate';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = {createdDate: -1};
        const list = await FeeCategory.find(query).select(fields).populate('feeCategory', 'name').sort(order).limit(limit).skip(skip).exec();
        totalItems = await FeeCategory.countDocuments(query).exec();
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                n: list[i].name,
                fc: list[i].feeCategory?.get('name'),
                rnp: list[i].receiptNoPrefix,
                ft: list[i].feeType,
                a: list[i].amount,
                g: list[i].group,
                cd: list[i].createdDate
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

exports.editFeeCategory = async (req, res) => {
    try {

        const currentItem = await FeeCategory.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.a) {
            dataToUpdate['amount'] = req.body.a;
        }
        if (req.body.rnp) {
            dataToUpdate['receiptNoPrefix'] = req.body.rnp;
        }
        if (req.body.d) {
            dataToUpdate['description'] = req.body.d;
        }
        if (req.body.g) {
            dataToUpdate['group'] = req.body.g;
        }
        if (req.body.ia !== currentItem.ia) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await FeeCategory.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.viewFeeCategory = async (req, res) => {
    try {

        const fields = 'id name receiptNoPrefix description amount group feeType totalAmount';
        const item = await FeeCategory.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                rnp: item.receiptNoPrefix,
                g: item.group,
                d: item.description
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.viewSubFeeCategory = async (req, res) => {
    try {

        const fields = 'id name description amount feeType';
        const item = await FeeCategory.findOne({ id: req.params.id, deletedDate: null }).select(fields).populate('feeCategory', 'name');
        if (item) {
            //GET DATE
            const dateList = await FeeDate.find({ subFeeCategoryId : item.id }).select('id startDate dueDate endDate');
            let dateArr = [];
            for (let i = 0; i < dateList.length; i++) {
                dateArr.push({
                    i: dateList[i].id,
                    sd: dateList[i].startDate,
                    dd: dateList[i].dueDate,
                    ed: dateList[i].endDate
                })
            }
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                fc: item.feeCategory.get('name'),
                a: item.amount,
                ft: item.feeType,
                da: dateArr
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
        const updatedItem = await FeeCategory.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Item status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteFeeCategory = async (req, res) => {
    try {

        //GET PAYMENT
        const paymentCount = await Payment.countDocuments({ feeCategoryId : req.params.id, deletedDate : null, isCancelled : false });
        if (paymentCount >  0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("Can'tDelete", "Can't delete this fee category"));
        }

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await FeeCategory.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            //DELETE SUB CATEGORIES
            //@TODO - DELETE DATE
            await FeeCategory.updateMany(
                { parentId: req.params.id, deletedDate: null },
                { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Item status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteSubFeeCategory = async (req, res) => {
    try {

        //GET PAYMENT
        const paymentCount = await Payment.countDocuments({ subFeeCategoryId : req.params.id, deletedDate : null, isCancelled : false });
        if (paymentCount >  0) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("Can'tDelete", "Can't delete this fee category"));
        }
        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await FeeCategory.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            //DELETE DATES
            await FeeDate.updateMany(
                { subFeeCategoryId: req.params.id, deletedDate: null },
                { $set: dataToUpdate },
                { new: true, upsert: false, useFindAndModify: false }).exec();
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Item status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.addFine = async (req, res) => {
    try {

        const feeCategoryId = req.body.i.split(',');
        for (let i = 0; i < feeCategoryId.length; i++) {
            const updateData = {
                type: req.body.t,
                fineAmount: req.body.fa,
                fineType: req.body.ft,
                fineIncrementIn: req.body.fii,
                days: req.body.d,
                maxFineAmount: req.body.mfa,
                isFineAdded: true
            }
            await FeeCategory.findOneAndUpdate({ id: feeCategoryId[i] }, {$set: updateData}, {
                new: true,
                upsert: false,
                useFindAndModify: false
            }).exec();
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee Category fine has been created successfully",
            i: feeCategoryId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewItem", exception.message));
    }

}

exports.fineList = async (req, res) => {
    try {

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(req.user.orgId);
        const academicId = academicData.id;
        let limit = 0, skip = 0, searchString = '', query = { academicId : academicId, isFineAdded : true, orgId: req.user.orgId };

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
        if (req.query.fci) {
            query.parentId = req.query.fci;
        }

        query.deletedDate = {'$eq': null};
        let result = [];
        let totalItems = 0;

        const fields = 'id name type fineAmount fineType createdDate';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = {createdDate: -1};
        const list = await FeeCategory.find(query).select(fields).populate('feeCategory', 'name').sort(order).limit(limit).skip(skip).exec();
        totalItems = await FeeCategory.countDocuments(query).exec();
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                n: list[i].name,
                fc: list[i].feeCategory?.get('name'),
                ai: list[i].type,
                fa: list[i].fineAmount,
                ft: list[i].fineType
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

exports.deleteFine = async (req, res) => {
    try {

        const dataToUpdate = {
            type: '',
            fineAmount: '',
            fineType: '',
            fineIncrementIn: '',
            days: 0,
            maxFineAmount: '',
            isFineAdded: false,

        }
        const updatedItem = await FeeCategory.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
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
