
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../modules/f12-node-user-app/utils/response-util');
const { Logger } = require('../../modules/f12-node-user-app/utils/logger');
const FeeAllocation = require('../../models/FeeAllocation');
const FeeCategory = require('../../models/FeeCategory');
const FeeWaiver = require('../../models/FeeWaiver');
const Student = require('../../models/Student');
const { getUuid } = require('../../modules/f12-node-user-app/utils/database-util');
const {getLatestAcademicYear, getTemplate, mapWildcard} = require("../library/base");
const FeeDate = require("../../models/FeeDate");
const FeeCollection = require("../../models/FeeCollection");
const Payment = require("../../modules/f12-node-organization-app/models/Payment");
const User = require("../../modules/f12-node-user-app/models/User");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const Academics = require("../../models/Academics");
const axios = require("axios");
const {sendNotification, sendMessage} = require("../../modules/f12-node-user-app/utils/notification-util");
const logger = new Logger(process.env.LOG_LEVEL);

exports.savePayment = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const method = req.body.m;
        const studentId = req.body.si;
        const studentData = await Student.findOne({ id : studentId }).select('_id classId divisionId').populate('feeWaiverCategoryVal', 'id').populate('parent', 'phoneNumber');
        const classId = studentData.classId;
        const divisionId = studentData.divisionId;
        const parentPhone = studentData.parent.get('phoneNumber');
        const studentFeeWaiverCategory = studentData.feeWaiverCategoryVal?.get('id');

        const orgData = await Organization.findOne({ id : orgId }).select('receiptCount');
        const note = req.body.n;
        const bankName = req.body.bn;
        const paymentDate = req.body.pd;
        const chequeNo = req.body.ch;
        const chequeDate = req.body.cd;
        const referenceId = req.body.ri;
        const data = req.body.d;
        let receiptNumber = req.body.r;
        const existReceiptCount = parseInt(orgData.receiptCount);
        if (!receiptNumber) {
            receiptNumber = existReceiptCount + 1;
        }

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let feeDates = {};
        let feeCollectionIds = [];
        let paymentIds = [];
        let totalAmountValue = 0;

        let totalAmount = 0;
        switch (method) {
            case 'cash':
                for (let i = 0; i < data.length; i++) {
                    const feeCollectionId = data[i].i;
                    const discount = data[i].d;
                    const feeTerms = data[i].ft;
                    const subFeeCat = await FeeCategory.findOne({
                        id: data[i].sfc,
                        deletedDate: null
                    }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                    const subFeeCatName = subFeeCat.name??'';
                    const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                    const amount = data[i].a;
                    if (amount > 0) {
                        totalAmount = totalAmount + amount;
                        const payment = await FeeCollection.findOne({
                            id: feeCollectionId,
                            deletedDate: null
                        }).select('id feeTerm').
                            populate('subFeeCategory', 'name id');
                        const totalTerms = payment.feeTerm;
                        const feeTermsIds = feeTerms.map(item => item?.i);
                        const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                        }
                        const dt = new Date();
                        let year = dt.getFullYear();
                        let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                        let day = ("0" + dt.getDate()).slice(-2);
                        const todayDate = year + '-' + month + '-' + day;
                        const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                        let totalAmountVal = amount;
                        const feeTermCount = feeTerms.length;
                        const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                        for (const term of totTermsUpdated) {
                            if (totalAmountVal <= 0) break; // Stop if no total amount left

                            let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                            const paidAmount = parseFloat(term.paidAmount) || 0;

                            // Deduct paid amount from term amount
                            if (paidAmount > 0) {
                                termAmount -= paidAmount;
                            }

                            if (termAmount > 0) {
                                const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                // If totalAmountVal can fully cover the term amount
                                const amountToPay = Math.min(totalAmountVal, termAmount);

                                // Update term's paid amount and status
                                term.paidAmount = paidAmount + amountToPay;
                                term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                term.discountAmount = singleDiscount;

                                // Fetch the fee date object
                                const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                // Save the payment
                                const savePaymentReq = new Payment({
                                    id: getUuid(),
                                    orgId: orgId,
                                    academicId: academicId,
                                    reference: 'STUDENT_FEE',
                                    referenceId: feeCollectionId,
                                    feeDateId: term.termId,
                                    feeDate: feeDate._id,
                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                    linkedUser: studentData._id,
                                    linkedStudent: studentData._id,
                                    type: method,
                                    note: note,
                                    amount: amountToPay,
                                    fine: term.fineAmount,
                                    discount: singleDiscount??0,
                                    paymentDate: paymentDate,
                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                    paymentType: 'INCOME',
                                    isActive: true,
                                    deletedDate: null,
                                    createdBy: req.user.id,
                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                });

                                const paymentData = await savePaymentReq.save();
                                paymentIds.push(paymentData.id);

                                // Deduct the paid amount from the total amount
                                totalAmountVal -= amountToPay;
                                //SEND PUSH NOTIFICATION
                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                let titleVal = 'Fees paid';
                                //GET TEMPLATE
                                const templateData = await getTemplate(orgId, 'fee-paid');
                                if (templateData) {
                                    const wildcardValues = {
                                        receiptno: receiptNoPrefix + receiptNumber,
                                        paidamount: totalAmountValue,
                                        orderid: totalAmountValue,
                                        institutionName: orgData.name
                                    };
                                    body = await mapWildcard(templateData.description, wildcardValues);
                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                }
                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                //Send whatsApp
                                const whatsAppPhone = parentPhone.slice(1);
                                await sendMessage(whatsAppPhone, body);
                            }

                            // Remove the payableAmount property after processing
                            delete term.payableAmount;
                        }

                        await FeeCollection.findOneAndUpdate(
                            { id: feeCollectionId },
                            { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                            { new: true, upsert: false, useFindAndModify: false }
                        ).exec();
                        feeCollectionIds.push(feeCollectionId);
                    } else {
                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id feeType name parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        const feeDateId = data[i].fdi;
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        let fineAmountValue = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm');
                            const totalTerms = payment.feeTerm;

                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            //UPDATE FEE COLLECTION
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = discount/feeTermCount??0;
                            const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();

                            const feeTermIds = feeTerms.map(item => item?.ti);

                            feeCollectionIds.push(feeCollectionId);
                            if (totTermsUpdated) {
                                for (let m = 0; m < totTermsUpdated.length; m++){
                                    if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                        if (totTermsUpdated[m].paidAmount > 0) {
                                            //GET FEE DATE
                                            const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                            const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                            let payingAmount = totTermsUpdated[m].paidAmount;
                                            let fineAmount = totTermsUpdated[m].fineAmount;
                                            if (feePayments) {
                                                const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                fineAmount = 0;
                                            }

                                            //SAVE TO PAYMENT
                                            const savePaymentReq = new Payment({
                                                id: getUuid(),
                                                orgId: orgId,
                                                academicId: academicId,
                                                reference: 'STUDENT_FEE',
                                                referenceId: feeCollectionId,
                                                feeDateId: totTermsUpdated[m].termId,
                                                feeDate: feeDate._id,
                                                feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                subFeeCategory: subFeeCategoryDataVal?._id,
                                                linkedUser: studentData._id,
                                                linkedStudent: studentData._id,
                                                type: method,
                                                note: note,
                                                amount: payingAmount,
                                                fine: fineAmount,
                                                discount: totTermsUpdated[m].discountAmount??0,
                                                paymentDate: paymentDate,
                                                receiptNumber: receiptNoPrefix + receiptNumber,
                                                paymentType: 'INCOME',
                                                isActive: true,
                                                deletedDate: null,
                                                createdBy: req.user.id,
                                                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                            });
                                            const paymentData = await savePaymentReq.save();
                                            //SEND PUSH NOTIFICATION
                                            totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                            const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                            const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                            let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                            let titleVal = 'Fees paid';
                                            //GET TEMPLATE
                                            const templateData = await getTemplate(orgId, 'fee-paid');
                                            if (templateData) {
                                                const wildcardValues = {
                                                    receiptno: receiptNoPrefix + receiptNumber,
                                                    paidamount: totalAmountValue,
                                                    orderid: totalAmountValue,
                                                    institutionName: orgData.name
                                                };
                                                body = await mapWildcard(templateData.description, wildcardValues);
                                                titleVal = await mapWildcard(templateData.name, wildcardValues);
                                            }
                                            sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                            //Send whatsApp
                                            const whatsAppPhone = parentPhone.slice(1);
                                            await sendMessage(whatsAppPhone, body);
                                            paymentIds.push(paymentData.id);
                                        }
                                    }
                                }
                            }
                        }
                    }
                    //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                    await completeCollection(feeCollectionId);
                }
                break;

                case 'cheque':
                    for (let i = 0; i < data.length; i++) {
                        const feeCollectionId = data[i].i;
                        const discount = data[i].d;
                        const feeTerms = data[i].ft;
                        const subFeeCat = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                        const subFeeCatName = subFeeCat.name??'';
                        const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                        const amount = data[i].a;
                        if (amount > 0) {
                            totalAmount = totalAmount + amount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm').
                            populate('subFeeCategory', 'name id');
                            const totalTerms = payment.feeTerm;
                            const feeTermsIds = feeTerms.map(item => item?.i);
                            const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            }
                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                            let totalAmountVal = amount;
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                            for (const term of totTermsUpdated) {
                                if (totalAmountVal <= 0) break; // Stop if no total amount left

                                let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                                const paidAmount = parseFloat(term.paidAmount) || 0;

                                // Deduct paid amount from term amount
                                if (paidAmount > 0) {
                                    termAmount -= paidAmount;
                                }

                                if (termAmount > 0) {
                                    const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                    // If totalAmountVal can fully cover the term amount
                                    const amountToPay = Math.min(totalAmountVal, termAmount);

                                    // Update term's paid amount and status
                                    term.paidAmount = paidAmount + amountToPay;
                                    term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                    term.discountAmount = singleDiscount;

                                    // Fetch the fee date object
                                    const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                    // Save the payment
                                    const savePaymentReq = new Payment({
                                        id: getUuid(),
                                        orgId: orgId,
                                        academicId: academicId,
                                        reference: 'STUDENT_FEE',
                                        referenceId: feeCollectionId,
                                        feeDateId: term.termId,
                                        feeDate: feeDate._id,
                                        feeCategoryId: subFeeCategoryDataVal?.parentId,
                                        subFeeCategoryId: subFeeCategoryDataVal?.id,
                                        subFeeCategory: subFeeCategoryDataVal?._id,
                                        linkedUser: studentData._id,
                                        linkedStudent: studentData._id,
                                        type: method,
                                        note: note,
                                        amount: amountToPay,
                                        fine: term.fineAmount,
                                        discount: singleDiscount??0,
                                        paymentDate: paymentDate,
                                        chequeNumber: chequeNo,
                                        chequeDate: chequeDate,
                                        bankName: bankName,
                                        receiptNumber: receiptNoPrefix + receiptNumber,
                                        paymentType: 'INCOME',
                                        isActive: true,
                                        deletedDate: null,
                                        createdBy: req.user.id,
                                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                    });

                                    const paymentData = await savePaymentReq.save();
                                    //SEND PUSH NOTIFICATION
                                    totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                    const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                    const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                    let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                    let titleVal = 'Fees paid';
                                    //GET TEMPLATE
                                    const templateData = await getTemplate(orgId, 'fee-paid');
                                    if (templateData) {
                                        const wildcardValues = {
                                            receiptno: receiptNoPrefix + receiptNumber,
                                            paidamount: totalAmountValue,
                                            orderid: totalAmountValue,
                                            institutionName: orgData.name
                                        };
                                        body = await mapWildcard(templateData.description, wildcardValues);
                                        titleVal = await mapWildcard(templateData.name, wildcardValues);
                                    }
                                    sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                    //Send whatsApp
                                    const whatsAppPhone = parentPhone.slice(1);
                                    await sendMessage(whatsAppPhone, body);
                                    paymentIds.push(paymentData.id);

                                    // Deduct the paid amount from the total amount
                                    totalAmountVal -= amountToPay;
                                }

                                // Remove the payableAmount property after processing
                                delete term.payableAmount;
                            }

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();
                            feeCollectionIds.push(feeCollectionId);
                        } else {
                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id feeType parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            const feeDateId = data[i].fdi;
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            let fineAmountValue = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                                const payment = await FeeCollection.findOne({
                                    id: feeCollectionId,
                                    deletedDate: null
                                }).select('id feeTerm');
                                const totalTerms = payment.feeTerm;

                                const dt = new Date();
                                let year = dt.getFullYear();
                                let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                                let day = ("0" + dt.getDate()).slice(-2);
                                const todayDate = year + '-' + month + '-' + day;
                                //UPDATE FEE COLLECTION
                                const feeTermCount = feeTerms.length;
                                const singleDiscount = discount/feeTermCount??0;
                                const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                                await FeeCollection.findOneAndUpdate(
                                    { id: feeCollectionId },
                                    { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                    { new: true, upsert: false, useFindAndModify: false }
                                ).exec();

                                const feeTermIds = feeTerms.map(item => item?.ti);

                                feeCollectionIds.push(feeCollectionId);
                                if (totTermsUpdated) {
                                    for (let m = 0; m < totTermsUpdated.length; m++){
                                        if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                            if (totTermsUpdated[m].paidAmount > 0) {
                                                //GET FEE DATE
                                                const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                                const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                                let payingAmount = totTermsUpdated[m].paidAmount;
                                                let fineAmount = totTermsUpdated[m].fineAmount;
                                                if (feePayments) {
                                                    const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                    payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                    fineAmount = 0;
                                                }

                                                //SAVE TO PAYMENT
                                                const savePaymentReq = new Payment({
                                                    id: getUuid(),
                                                    orgId: orgId,
                                                    academicId: academicId,
                                                    reference: 'STUDENT_FEE',
                                                    referenceId: feeCollectionId,
                                                    feeDateId: totTermsUpdated[m].termId,
                                                    feeDate: feeDate._id,
                                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                                    linkedUser: studentData._id,
                                                    linkedStudent: studentData._id,
                                                    type: method,
                                                    note: note,
                                                    amount: payingAmount,
                                                    fine: fineAmount,
                                                    discount: totTermsUpdated[m].discountAmount??0,
                                                    paymentDate: paymentDate,
                                                    chequeNumber: chequeNo,
                                                    chequeDate: chequeDate,
                                                    bankName: bankName,
                                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                                    paymentType: 'INCOME',
                                                    isActive: true,
                                                    deletedDate: null,
                                                    createdBy: req.user.id,
                                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                                });
                                                const paymentData = await savePaymentReq.save();
                                                //SEND PUSH NOTIFICATION
                                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                                let titleVal = 'Fees paid';
                                                //GET TEMPLATE
                                                const templateData = await getTemplate(orgId, 'fee-paid');
                                                if (templateData) {
                                                    const wildcardValues = {
                                                        receiptno: receiptNoPrefix + receiptNumber,
                                                        paidamount: totalAmountValue,
                                                        orderid: totalAmountValue,
                                                        institutionName: orgData.name
                                                    };
                                                    body = await mapWildcard(templateData.description, wildcardValues);
                                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                                }
                                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                                //Send whatsApp
                                                const whatsAppPhone = parentPhone.slice(1);
                                                await sendMessage(whatsAppPhone, body);
                                                paymentIds.push(paymentData.id);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                        await completeCollection(feeCollectionId);
                    }
                break;

                case 'neft':
                    for (let i = 0; i < data.length; i++) {
                        const feeCollectionId = data[i].i;
                        const discount = data[i].d;
                        const feeTerms = data[i].ft;
                        const subFeeCat = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                        const subFeeCatName = subFeeCat.name??'';
                        const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                        const amount = data[i].a;
                        if (amount > 0) {
                            totalAmount = totalAmount + amount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm').
                            populate('subFeeCategory', 'name id');
                            const totalTerms = payment.feeTerm;
                            const feeTermsIds = feeTerms.map(item => item?.i);
                            const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            }
                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                            let totalAmountVal = amount;
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                            for (const term of totTermsUpdated) {
                                if (totalAmountVal <= 0) break; // Stop if no total amount left

                                let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                                const paidAmount = parseFloat(term.paidAmount) || 0;

                                // Deduct paid amount from term amount
                                if (paidAmount > 0) {
                                    termAmount -= paidAmount;
                                }

                                if (termAmount > 0) {
                                    const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                    // If totalAmountVal can fully cover the term amount
                                    const amountToPay = Math.min(totalAmountVal, termAmount);

                                    // Update term's paid amount and status
                                    term.paidAmount = paidAmount + amountToPay;
                                    term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                    term.discountAmount = singleDiscount;

                                    // Fetch the fee date object
                                    const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                    // Save the payment
                                    const savePaymentReq = new Payment({
                                        id: getUuid(),
                                        orgId: orgId,
                                        academicId: academicId,
                                        reference: 'STUDENT_FEE',
                                        referenceId: feeCollectionId,
                                        feeDateId: term.termId,
                                        feeDate: feeDate._id,
                                        feeCategoryId: subFeeCategoryDataVal?.parentId,
                                        subFeeCategoryId: subFeeCategoryDataVal?.id,
                                        subFeeCategory: subFeeCategoryDataVal?._id,
                                        linkedUser: studentData._id,
                                        linkedStudent: studentData._id,
                                        type: method,
                                        note: note,
                                        amount: amountToPay,
                                        fine: term.fineAmount,
                                        discount: singleDiscount??0,
                                        paymentDate: paymentDate,
                                        chequeNumber: chequeNo,
                                        chequeDate: chequeDate,
                                        bankName: bankName,
                                        bankReferenceId: referenceId,
                                        receiptNumber: receiptNoPrefix + receiptNumber,
                                        paymentType: 'INCOME',
                                        isActive: true,
                                        deletedDate: null,
                                        createdBy: req.user.id,
                                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                    });

                                    const paymentData = await savePaymentReq.save();
                                    //SEND PUSH NOTIFICATION
                                    totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                    const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                    const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                    let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                    let titleVal = 'Fees paid';
                                    //GET TEMPLATE
                                    const templateData = await getTemplate(orgId, 'fee-paid');
                                    if (templateData) {
                                        const wildcardValues = {
                                            receiptno: receiptNoPrefix + receiptNumber,
                                            paidamount: totalAmountValue,
                                            orderid: totalAmountValue,
                                            institutionName: orgData.name
                                        };
                                        body = await mapWildcard(templateData.description, wildcardValues);
                                        titleVal = await mapWildcard(templateData.name, wildcardValues);
                                    }
                                    sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                    //Send whatsApp
                                    const whatsAppPhone = parentPhone.slice(1);
                                    await sendMessage(whatsAppPhone, body);
                                    paymentIds.push(paymentData.id);

                                    // Deduct the paid amount from the total amount
                                    totalAmountVal -= amountToPay;
                                }

                                // Remove the payableAmount property after processing
                                delete term.payableAmount;
                            }

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();
                            feeCollectionIds.push(feeCollectionId);
                        } else {
                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id feeType parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            const feeDateId = data[i].fdi;
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            let fineAmountValue = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                                const payment = await FeeCollection.findOne({
                                    id: feeCollectionId,
                                    deletedDate: null
                                }).select('id feeTerm');
                                const totalTerms = payment.feeTerm;

                                const dt = new Date();
                                let year = dt.getFullYear();
                                let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                                let day = ("0" + dt.getDate()).slice(-2);
                                const todayDate = year + '-' + month + '-' + day;
                                //UPDATE FEE COLLECTION
                                const feeTermCount = feeTerms.length;
                                const singleDiscount = discount/feeTermCount??0;
                                const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                                await FeeCollection.findOneAndUpdate(
                                    { id: feeCollectionId },
                                    { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                    { new: true, upsert: false, useFindAndModify: false }
                                ).exec();

                                const feeTermIds = feeTerms.map(item => item?.ti);

                                feeCollectionIds.push(feeCollectionId);
                                if (totTermsUpdated) {
                                    for (let m = 0; m < totTermsUpdated.length; m++){
                                        if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                            if (totTermsUpdated[m].paidAmount > 0) {
                                                //GET FEE DATE
                                                const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                                const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                                let payingAmount = totTermsUpdated[m].paidAmount;
                                                let fineAmount = totTermsUpdated[m].fineAmount;
                                                if (feePayments) {
                                                    const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                    payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                    fineAmount = 0;
                                                }

                                                //SAVE TO PAYMENT
                                                const savePaymentReq = new Payment({
                                                    id: getUuid(),
                                                    orgId: orgId,
                                                    academicId: academicId,
                                                    reference: 'STUDENT_FEE',
                                                    referenceId: feeCollectionId,
                                                    feeDateId: totTermsUpdated[m].termId,
                                                    feeDate: feeDate._id,
                                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                                    linkedUser: studentData._id,
                                                    linkedStudent: studentData._id,
                                                    type: method,
                                                    note: note,
                                                    amount: payingAmount,
                                                    fine: fineAmount,
                                                    discount: totTermsUpdated[m].discountAmount??0,
                                                    paymentDate: paymentDate,
                                                    chequeNumber: chequeNo,
                                                    chequeDate: chequeDate,
                                                    bankName: bankName,
                                                    bankReferenceId: referenceId,
                                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                                    paymentType: 'INCOME',
                                                    isActive: true,
                                                    deletedDate: null,
                                                    createdBy: req.user.id,
                                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                                });
                                                const paymentData = await savePaymentReq.save();
                                                //SEND PUSH NOTIFICATION
                                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                                let titleVal = 'Fees paid';
                                                //GET TEMPLATE
                                                const templateData = await getTemplate(orgId, 'fee-paid');
                                                if (templateData) {
                                                    const wildcardValues = {
                                                        receiptno: receiptNoPrefix + receiptNumber,
                                                        paidamount: totalAmountValue,
                                                        orderid: totalAmountValue,
                                                        institutionName: orgData.name
                                                    };
                                                    body = await mapWildcard(templateData.description, wildcardValues);
                                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                                }
                                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                                //Send whatsApp
                                                const whatsAppPhone = parentPhone.slice(1);
                                                await sendMessage(whatsAppPhone, body);
                                                paymentIds.push(paymentData.id);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                        await completeCollection(feeCollectionId);
                    }

                break;

                case 'chellan':
                    for (let i = 0; i < data.length; i++) {
                        const feeCollectionId = data[i].i;
                        const discount = data[i].d;
                        const feeTerms = data[i].ft;
                        const subFeeCat = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                        const subFeeCatName = subFeeCat.name ?? '';
                        const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                        const amount = data[i].a;
                        if (amount > 0) {
                            totalAmount = totalAmount + amount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm').
                            populate('subFeeCategory', 'name id');
                            const totalTerms = payment.feeTerm;
                            const feeTermsIds = feeTerms.map(item => item?.i);
                            const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            }
                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                            let totalAmountVal = amount;
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                            for (const term of totTermsUpdated) {
                                if (totalAmountVal <= 0) break; // Stop if no total amount left

                                let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                                const paidAmount = parseFloat(term.paidAmount) || 0;

                                // Deduct paid amount from term amount
                                if (paidAmount > 0) {
                                    termAmount -= paidAmount;
                                }

                                if (termAmount > 0) {
                                    const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                    // If totalAmountVal can fully cover the term amount
                                    const amountToPay = Math.min(totalAmountVal, termAmount);

                                    // Update term's paid amount and status
                                    term.paidAmount = paidAmount + amountToPay;
                                    term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                    term.discountAmount = singleDiscount;

                                    // Fetch the fee date object
                                    const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                    // Save the payment
                                    const savePaymentReq = new Payment({
                                        id: getUuid(),
                                        orgId: orgId,
                                        academicId: academicId,
                                        reference: 'STUDENT_FEE',
                                        referenceId: feeCollectionId,
                                        feeDateId: term.termId,
                                        feeDate: feeDate._id,
                                        feeCategoryId: subFeeCategoryDataVal?.parentId,
                                        subFeeCategoryId: subFeeCategoryDataVal?.id,
                                        subFeeCategory: subFeeCategoryDataVal?._id,
                                        linkedUser: studentData._id,
                                        linkedStudent: studentData._id,
                                        type: method,
                                        note: note,
                                        amount: amountToPay,
                                        fine: term.fineAmount,
                                        discount: singleDiscount??0,
                                        paymentDate: paymentDate,
                                        chequeNumber: chequeNo,
                                        chequeDate: chequeDate,
                                        bankName: bankName,
                                        bankReferenceId: referenceId,
                                        receiptNumber: receiptNoPrefix + receiptNumber,
                                        paymentType: 'INCOME',
                                        isActive: true,
                                        deletedDate: null,
                                        createdBy: req.user.id,
                                        createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                    });

                                    const paymentData = await savePaymentReq.save();
                                    //SEND PUSH NOTIFICATION
                                    totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                    const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                    const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                    let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                    let titleVal = 'Fees paid';
                                    //GET TEMPLATE
                                    const templateData = await getTemplate(orgId, 'fee-paid');
                                    if (templateData) {
                                        const wildcardValues = {
                                            receiptno: receiptNoPrefix + receiptNumber,
                                            paidamount: totalAmountValue,
                                            orderid: totalAmountValue,
                                            institutionName: orgData.name
                                        };
                                        body = await mapWildcard(templateData.description, wildcardValues);
                                        titleVal = await mapWildcard(templateData.name, wildcardValues);
                                    }
                                    sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                    //Send whatsApp
                                    const whatsAppPhone = parentPhone.slice(1);
                                    await sendMessage(whatsAppPhone, body);
                                    paymentIds.push(paymentData.id);

                                    // Deduct the paid amount from the total amount
                                    totalAmountVal -= amountToPay;
                                }

                                // Remove the payableAmount property after processing
                                delete term.payableAmount;
                            }

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();
                            feeCollectionIds.push(feeCollectionId);
                        } else {
                            const subFeeCategoryDataVal = await FeeCategory.findOne({
                                id: data[i].sfc,
                                deletedDate: null
                            }).select('id feeType parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                            const feeDateId = data[i].fdi;
                            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                            let deductionAmount = 0;
                            let fineAmountValue = 0;
                            if (subFeeCategoryDataVal) {
                                if (studentFeeWaiverCategory) {
                                    //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                    const feeWaiver = await FeeWaiver.findOne({
                                        subFeeCategoryId: data[i].sfc,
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
                                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                                } else {
                                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                                }
                                            } else {

                                            }
                                        }
                                    }
                                }

                                let totalAmount = parseInt(feeTerms.length) * singleAmount;
                                const payment = await FeeCollection.findOne({
                                    id: feeCollectionId,
                                    deletedDate: null
                                }).select('id feeTerm');
                                const totalTerms = payment.feeTerm;

                                const dt = new Date();
                                let year = dt.getFullYear();
                                let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                                let day = ("0" + dt.getDate()).slice(-2);
                                const todayDate = year + '-' + month + '-' + day;
                                //UPDATE FEE COLLECTION
                                const feeTermCount = feeTerms.length;
                                const singleDiscount = discount/feeTermCount??0;
                                const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                                await FeeCollection.findOneAndUpdate(
                                    { id: feeCollectionId },
                                    { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                    { new: true, upsert: false, useFindAndModify: false }
                                ).exec();

                                const feeTermIds = feeTerms.map(item => item?.ti);

                                feeCollectionIds.push(feeCollectionId);
                                if (totTermsUpdated) {
                                    for (let m = 0; m < totTermsUpdated.length; m++){
                                        if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                            if (totTermsUpdated[m].paidAmount > 0) {
                                                //GET FEE DATE
                                                const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                                const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                                let payingAmount = totTermsUpdated[m].paidAmount;
                                                let fineAmount = totTermsUpdated[m].fineAmount;
                                                if (feePayments) {
                                                    const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                    payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                    fineAmount = 0;
                                                }

                                                //SAVE TO PAYMENT
                                                const savePaymentReq = new Payment({
                                                    id: getUuid(),
                                                    orgId: orgId,
                                                    academicId: academicId,
                                                    reference: 'STUDENT_FEE',
                                                    referenceId: feeCollectionId,
                                                    feeDateId: totTermsUpdated[m].termId,
                                                    feeDate: feeDate._id,
                                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                                    linkedUser: studentData._id,
                                                    linkedStudent: studentData._id,
                                                    type: method,
                                                    note: note,
                                                    amount: payingAmount,
                                                    fine: fineAmount,
                                                    discount: totTermsUpdated[m].discountAmount??0,
                                                    paymentDate: paymentDate,
                                                    chequeNumber: chequeNo,
                                                    chequeDate: chequeDate,
                                                    bankName: bankName,
                                                    bankReferenceId: referenceId,
                                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                                    paymentType: 'INCOME',
                                                    isActive: true,
                                                    deletedDate: null,
                                                    createdBy: req.user.id,
                                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                                });
                                                const paymentData = await savePaymentReq.save();
                                                //SEND PUSH NOTIFICATION
                                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                                let titleVal = 'Fees paid';
                                                //GET TEMPLATE
                                                const templateData = await getTemplate(orgId, 'fee-paid');
                                                if (templateData) {
                                                    const wildcardValues = {
                                                        receiptno: receiptNoPrefix + receiptNumber,
                                                        paidamount: totalAmountValue,
                                                        orderid: totalAmountValue,
                                                        institutionName: orgData.name
                                                    };
                                                    body = await mapWildcard(templateData.description, wildcardValues);
                                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                                }
                                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                                //Send whatsApp
                                                const whatsAppPhone = parentPhone.slice(1);
                                                await sendMessage(whatsAppPhone, body);
                                                paymentIds.push(paymentData.id);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                        await completeCollection(feeCollectionId);
                    }
                break;

            case 'write-off':
                for (let i = 0; i < data.length; i++) {
                    const feeCollectionId = data[i].i;
                    const discount = data[i].d;
                    const feeTerms = data[i].ft;
                    const subFeeCat = await FeeCategory.findOne({
                        id: data[i].sfc,
                        deletedDate: null
                    }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                    const subFeeCatName = subFeeCat.name ?? '';
                    const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                    const amount = data[i].a;
                    if (amount > 0) {
                        totalAmount = totalAmount + amount;
                        const payment = await FeeCollection.findOne({
                            id: feeCollectionId,
                            deletedDate: null
                        }).select('id feeTerm').
                        populate('subFeeCategory', 'name id');
                        const totalTerms = payment.feeTerm;
                        const feeTermsIds = feeTerms.map(item => item?.i);
                        const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                        }
                        const dt = new Date();
                        let year = dt.getFullYear();
                        let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                        let day = ("0" + dt.getDate()).slice(-2);
                        const todayDate = year + '-' + month + '-' + day;
                        const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                        let totalAmountVal = amount;
                        const feeTermCount = feeTerms.length;
                        const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                        for (const term of totTermsUpdated) {
                            if (totalAmountVal <= 0) break; // Stop if no total amount left

                            let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                            const paidAmount = parseFloat(term.paidAmount) || 0;

                            // Deduct paid amount from term amount
                            if (paidAmount > 0) {
                                termAmount -= paidAmount;
                            }

                            if (termAmount > 0) {
                                const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                // If totalAmountVal can fully cover the term amount
                                const amountToPay = Math.min(totalAmountVal, termAmount);

                                // Update term's paid amount and status
                                term.paidAmount = paidAmount + amountToPay;
                                term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                term.discountAmount = singleDiscount;

                                // Fetch the fee date object
                                const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                // Save the payment
                                const savePaymentReq = new Payment({
                                    id: getUuid(),
                                    orgId: orgId,
                                    academicId: academicId,
                                    reference: 'STUDENT_FEE',
                                    referenceId: feeCollectionId,
                                    feeDateId: term.termId,
                                    feeDate: feeDate._id,
                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                    linkedUser: studentData._id,
                                    linkedStudent: studentData._id,
                                    type: method,
                                    note: note,
                                    amount: amountToPay,
                                    fine: term.fineAmount,
                                    discount: singleDiscount??0,
                                    paymentDate: paymentDate,
                                    chequeNumber: chequeNo,
                                    chequeDate: chequeDate,
                                    bankName: bankName,
                                    bankReferenceId: referenceId,
                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                    paymentType: 'INCOME',
                                    isActive: true,
                                    deletedDate: null,
                                    createdBy: req.user.id,
                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                });

                                const paymentData = await savePaymentReq.save();
                                //SEND PUSH NOTIFICATION
                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                let titleVal = 'Fees paid';
                                //GET TEMPLATE
                                const templateData = await getTemplate(orgId, 'fee-paid');
                                if (templateData) {
                                    const wildcardValues = {
                                        receiptno: receiptNoPrefix + receiptNumber,
                                        paidamount: totalAmountValue,
                                        orderid: totalAmountValue,
                                        institutionName: orgData.name
                                    };
                                    body = await mapWildcard(templateData.description, wildcardValues);
                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                }
                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                //Send whatsApp
                                const whatsAppPhone = parentPhone.slice(1);
                                await sendMessage(whatsAppPhone, body);
                                paymentIds.push(paymentData.id);

                                // Deduct the paid amount from the total amount
                                totalAmountVal -= amountToPay;
                            }

                            // Remove the payableAmount property after processing
                            delete term.payableAmount;
                        }

                        await FeeCollection.findOneAndUpdate(
                            { id: feeCollectionId },
                            { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                            { new: true, upsert: false, useFindAndModify: false }
                        ).exec();
                        feeCollectionIds.push(feeCollectionId);
                    } else {
                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id feeType parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        const feeDateId = data[i].fdi;
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        let fineAmountValue = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm');
                            const totalTerms = payment.feeTerm;

                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            //UPDATE FEE COLLECTION
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = discount/feeTermCount??0;
                            const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();

                            const feeTermIds = feeTerms.map(item => item?.ti);

                            feeCollectionIds.push(feeCollectionId);
                            if (totTermsUpdated) {
                                for (let m = 0; m < totTermsUpdated.length; m++){
                                    if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                        if (totTermsUpdated[m].paidAmount > 0) {
                                            //GET FEE DATE
                                            const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                            const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                            let payingAmount = totTermsUpdated[m].paidAmount;
                                            let fineAmount = totTermsUpdated[m].fineAmount;
                                            if (feePayments) {
                                                const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                fineAmount = 0;
                                            }

                                            //SAVE TO PAYMENT
                                            const savePaymentReq = new Payment({
                                                id: getUuid(),
                                                orgId: orgId,
                                                academicId: academicId,
                                                reference: 'STUDENT_FEE',
                                                referenceId: feeCollectionId,
                                                feeDateId: totTermsUpdated[m].termId,
                                                feeDate: feeDate._id,
                                                feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                subFeeCategory: subFeeCategoryDataVal?._id,
                                                linkedUser: studentData._id,
                                                linkedStudent: studentData._id,
                                                type: method,
                                                note: note,
                                                amount: payingAmount,
                                                fine: fineAmount,
                                                discount: totTermsUpdated[m].discountAmount??0,
                                                paymentDate: paymentDate,
                                                chequeNumber: chequeNo,
                                                chequeDate: chequeDate,
                                                bankName: bankName,
                                                bankReferenceId: referenceId,
                                                receiptNumber: receiptNoPrefix + receiptNumber,
                                                paymentType: 'INCOME',
                                                isActive: true,
                                                deletedDate: null,
                                                createdBy: req.user.id,
                                                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                            });
                                            const paymentData = await savePaymentReq.save();
                                            //SEND PUSH NOTIFICATION
                                            totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                            const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                            const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                            let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                            let titleVal = 'Fees paid';
                                            //GET TEMPLATE
                                            const templateData = await getTemplate(orgId, 'fee-paid');
                                            if (templateData) {
                                                const wildcardValues = {
                                                    receiptno: receiptNoPrefix + receiptNumber,
                                                    paidamount: totalAmountValue,
                                                    orderid: totalAmountValue,
                                                    institutionName: orgData.name
                                                };
                                                body = await mapWildcard(templateData.description, wildcardValues);
                                                titleVal = await mapWildcard(templateData.name, wildcardValues);
                                            }
                                            sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                            //Send whatsApp
                                            const whatsAppPhone = parentPhone.slice(1);
                                            await sendMessage(whatsAppPhone, body);
                                            paymentIds.push(paymentData.id);
                                        }
                                    }
                                }
                            }
                        }
                    }
                    //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                    await completeCollection(feeCollectionId);
                }
                break;

            case 'online':
                for (let i = 0; i < data.length; i++) {
                    const feeCollectionId = data[i].i;
                    const discount = data[i].d;
                    const feeTerms = data[i].ft;
                    const subFeeCat = await FeeCategory.findOne({
                        id: data[i].sfc,
                        deletedDate: null
                    }).select('id _id amount name').populate('feeCategory', 'receiptNoPrefix');
                    const subFeeCatName = subFeeCat.name??'';
                    const receiptNoPrefix = subFeeCat.feeCategory.get('receiptNoPrefix') ?? '';
                    const amount = data[i].a;
                    if (amount > 0) {
                        totalAmount = totalAmount + amount;
                        const payment = await FeeCollection.findOne({
                            id: feeCollectionId,
                            deletedDate: null
                        }).select('id feeTerm').
                        populate('subFeeCategory', 'name id');
                        const totalTerms = payment.feeTerm;
                        const feeTermsIds = feeTerms.map(item => item?.i);
                        const selectedFeeTerms = totalTerms.filter(item => feeTermsIds.includes(item.id));

                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id _id parentId feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                        }
                        const dt = new Date();
                        let year = dt.getFullYear();
                        let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                        let day = ("0" + dt.getDate()).slice(-2);
                        const todayDate = year + '-' + month + '-' + day;
                        const totTermsUpdated = await updateTotalTermsAmount(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount);

                        let totalAmountVal = amount;
                        const feeTermCount = feeTerms.length;
                        const singleDiscount = parseFloat(discount??0)/parseInt(feeTermCount)??0;

                        for (const term of totTermsUpdated) {
                            if (totalAmountVal <= 0) break; // Stop if no total amount left

                            let termAmount = parseFloat(term.payableAmount) || 0; // Safely parse and default to 0
                            const paidAmount = parseFloat(term.paidAmount) || 0;

                            // Deduct paid amount from term amount
                            if (paidAmount > 0) {
                                termAmount -= paidAmount;
                            }

                            if (termAmount > 0) {
                                const feeTermId = selectedFeeTerms.find(f => f.termId === term.termId).termId;

                                // If totalAmountVal can fully cover the term amount
                                const amountToPay = Math.min(totalAmountVal, termAmount);

                                // Update term's paid amount and status
                                term.paidAmount = paidAmount + amountToPay;
                                term.isPaid = totalAmountVal >= termAmount; // Mark as fully paid if sufficient amount
                                term.discountAmount = singleDiscount;

                                // Fetch the fee date object
                                const feeDate = await FeeDate.findOne({ id: feeTermId }).select('id _id');

                                // Save the payment
                                const savePaymentReq = new Payment({
                                    id: getUuid(),
                                    orgId: orgId,
                                    academicId: academicId,
                                    reference: 'STUDENT_FEE',
                                    referenceId: feeCollectionId,
                                    feeDateId: term.termId,
                                    feeDate: feeDate._id,
                                    feeCategoryId: subFeeCategoryDataVal?.parentId,
                                    subFeeCategoryId: subFeeCategoryDataVal?.id,
                                    subFeeCategory: subFeeCategoryDataVal?._id,
                                    linkedUser: studentData._id,
                                    linkedStudent: studentData._id,
                                    type: method,
                                    note: note,
                                    amount: amountToPay,
                                    fine: term.fineAmount,
                                    discount: singleDiscount??0,
                                    paymentDate: paymentDate,
                                    receiptNumber: receiptNoPrefix + receiptNumber,
                                    paymentType: 'INCOME',
                                    isActive: true,
                                    deletedDate: null,
                                    createdBy: req.user.id,
                                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                });

                                const paymentData = await savePaymentReq.save();
                                paymentIds.push(paymentData.id);

                                // Deduct the paid amount from the total amount
                                totalAmountVal -= amountToPay;
                                //SEND PUSH NOTIFICATION
                                totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                let titleVal = 'Fees paid';
                                //GET TEMPLATE
                                const templateData = await getTemplate(orgId, 'fee-paid');
                                if (templateData) {
                                    const wildcardValues = {
                                        receiptno: receiptNoPrefix + receiptNumber,
                                        paidamount: totalAmountValue,
                                        orderid: totalAmountValue,
                                        institutionName: orgData.name
                                    };
                                    body = await mapWildcard(templateData.description, wildcardValues);
                                    titleVal = await mapWildcard(templateData.name, wildcardValues);
                                }
                                sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                //Send whatsApp
                                const whatsAppPhone = parentPhone.slice(1);
                                await sendMessage(whatsAppPhone, body);
                            }

                            // Remove the payableAmount property after processing
                            delete term.payableAmount;
                        }

                        await FeeCollection.findOneAndUpdate(
                            { id: feeCollectionId },
                            { $set: { feeTerm: totTermsUpdated, discount : singleDiscount } },
                            { new: true, upsert: false, useFindAndModify: false }
                        ).exec();
                        feeCollectionIds.push(feeCollectionId);
                    } else {
                        const subFeeCategoryDataVal = await FeeCategory.findOne({
                            id: data[i].sfc,
                            deletedDate: null
                        }).select('id feeType name parentId type fineAmount amount fineType fineIncrementIn days maxFineAmount');
                        const feeDateId = data[i].fdi;
                        let singleAmount = parseFloat(subFeeCategoryDataVal.amount);
                        let deductionAmount = 0;
                        let fineAmountValue = 0;
                        if (subFeeCategoryDataVal) {
                            if (studentFeeWaiverCategory) {
                                //CHECK IF THE FEE WAIVER CATEGORY IS EXEMPTION
                                const feeWaiver = await FeeWaiver.findOne({
                                    subFeeCategoryId: data[i].sfc,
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
                                                singleAmount = singleAmount - parseFloat(deductionAmount);
                                            } else {
                                                const deductionAmountVal = singleAmount * deductionAmount / 100;
                                                singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                            }
                                        } else {

                                        }
                                    }
                                }
                            }

                            let totalAmount = parseInt(feeTerms.length) * singleAmount;
                            const payment = await FeeCollection.findOne({
                                id: feeCollectionId,
                                deletedDate: null
                            }).select('id feeTerm');
                            const totalTerms = payment.feeTerm;

                            const dt = new Date();
                            let year = dt.getFullYear();
                            let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                            let day = ("0" + dt.getDate()).slice(-2);
                            const todayDate = year + '-' + month + '-' + day;
                            //UPDATE FEE COLLECTION
                            const feeTermCount = feeTerms.length;
                            const singleDiscount = discount/feeTermCount??0;
                            const totTermsUpdated = await updateTotalTerms(data[i].sfc, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount);

                            await FeeCollection.findOneAndUpdate(
                                { id: feeCollectionId },
                                { $set: { feeTerm: totTermsUpdated, discount : discount??0 } },
                                { new: true, upsert: false, useFindAndModify: false }
                            ).exec();

                            const feeTermIds = feeTerms.map(item => item?.ti);

                            feeCollectionIds.push(feeCollectionId);
                            if (totTermsUpdated) {
                                for (let m = 0; m < totTermsUpdated.length; m++){
                                    if (totTermsUpdated[m].termId.includes(feeTermIds)) {
                                        if (totTermsUpdated[m].paidAmount > 0) {
                                            //GET FEE DATE
                                            const feeDate = await FeeDate.findOne({id: totTermsUpdated[m].termId}).select('id _id');
                                            const feePayments = await Payment.find({isCancelled : false, referenceId: feeCollectionId, feeDateId : totTermsUpdated[m].termId}).select('id amount');
                                            let payingAmount = totTermsUpdated[m].paidAmount;
                                            let fineAmount = totTermsUpdated[m].fineAmount;
                                            if (feePayments) {
                                                const amountSum = feePayments.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
                                                payingAmount = parseFloat(totTermsUpdated[m].paidAmount) - parseFloat(amountSum);
                                                fineAmount = 0;
                                            }

                                            //SAVE TO PAYMENT
                                            const savePaymentReq = new Payment({
                                                id: getUuid(),
                                                orgId: orgId,
                                                academicId: academicId,
                                                reference: 'STUDENT_FEE',
                                                referenceId: feeCollectionId,
                                                feeDateId: totTermsUpdated[m].termId,
                                                feeDate: feeDate._id,
                                                feeCategoryId: subFeeCategoryDataVal?.parentId,
                                                subFeeCategoryId: subFeeCategoryDataVal?.id,
                                                subFeeCategory: subFeeCategoryDataVal?._id,
                                                linkedUser: studentData._id,
                                                linkedStudent: studentData._id,
                                                type: method,
                                                note: note,
                                                amount: payingAmount,
                                                fine: fineAmount,
                                                discount: totTermsUpdated[m].discountAmount??0,
                                                paymentDate: paymentDate,
                                                receiptNumber: receiptNoPrefix + receiptNumber,
                                                paymentType: 'INCOME',
                                                isActive: true,
                                                deletedDate: null,
                                                createdBy: req.user.id,
                                                createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                                            });
                                            const paymentData = await savePaymentReq.save();
                                            //SEND PUSH NOTIFICATION
                                            totalAmountValue = parseFloat(amountToPay) + parseFloat(term.fineAmount) - parseFloat(singleDiscount);
                                            const userData = await User.findOne({ id: req.user.id }).select('firstName lastName');
                                            const userName = [userData.firstName, userData.lastName].filter(Boolean).join(' ');
                                            let body = 'Fee amount of '+totalAmountValue+' successfully paid for '+ subFeeCatName;
                                            let titleVal = 'Fees paid';
                                            //GET TEMPLATE
                                            const templateData = await getTemplate(orgId, 'fee-paid');
                                            if (templateData) {
                                                const wildcardValues = {
                                                    receiptno: receiptNoPrefix + receiptNumber,
                                                    paidamount: totalAmountValue,
                                                    orderid: totalAmountValue,
                                                    institutionName: orgData.name
                                                };
                                                body = await mapWildcard(templateData.description, wildcardValues);
                                                titleVal = await mapWildcard(templateData.name, wildcardValues);
                                            }
                                            //send push notification
                                            sendNotification('FEE_PAID_NOTIFICATION', studentId, userName, titleVal, '', body, classId, divisionId);
                                            //Send whatsApp
                                            const whatsAppPhone = parentPhone.slice(1);
                                            await sendMessage(whatsAppPhone, body);
                                            paymentIds.push(paymentData.id);
                                        }
                                    }
                                }
                            }
                        }
                    }
                    //UPDATE ISCOMPLETED IF ALL FEE TERMS COMPLETED
                    //await completeCollection(feeCollectionId);
                }
                break;
            default:
                throw new Error('Invalid value');
        }
        await Organization.findOneAndUpdate({ id: orgId }, { $set: {receiptCount : parseInt(existReceiptCount) + 1} }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee has been collected successfully",
            i: paymentIds,
            si: studentId
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }

}

exports.feeCollectionOld = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }
        const classId = req.query.ci;
        const divId = req.query.di;
        const studentId = req.query.si;
        const studentPhrase = req.query.s;
        if (!studentId && !studentPhrase) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([], { totalItems : 0 }));
        }
        const studentIdVal = studentId??studentPhrase;
        let limit = 0, skip = 0;
        let query = { academicId: academicId, orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (studentPhrase) {
            const studentData = await Student.findOne({ id : studentPhrase }).select('id classId divisionId')
            query.$or = [
                {feeFor : '1'},
                {$and: [{studentId: studentPhrase}, {feeFor: '3'}]},
                {$and: [{divisionId: studentData.divisionId}, {feeFor: '2'}]}
            ];
        } else if (classId && divId && studentId) {
            query.$or = [
                {feeFor : '1'},
                {$and: [{studentId: studentId}, {feeFor: '3'}]},
                {$and: [{divisionId: divId}, {feeFor: '2'}]}
            ];
        }
        const fields = 'id totalAmount amount subFeeCategoryId createdDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);
        let totalAmount = 0;
        const list = await FeeAllocation.find(query)
            .select(fields)
            .populate('feeCategory', 'name')
            .populate('subFeeCategory', 'name id')
            .populate('class', 'name')
            .populate('division', 'name')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await FeeAllocation.countDocuments(query).exec();

        let result = [];
        //GET STUDENT FEE WAIVER CATEGORY
        const studentData = await Student.findOne({ id : studentIdVal }).populate('feeWaiverCategoryVal', 'id');
        const studentFeeWaiverCategory = studentData.feeWaiverCategoryVal?.get('id');

        let dueAmount = 0;
        for (let i = 0; i < list.length; i++) {
            const item = list[i];

            const payment = await FeeCollection.find({
                academicId: academicId,
                studentId: studentIdVal,
                isCompleted: true,
                subFeeCategoryId: item.subFeeCategoryId,
                deletedDate: null
            }).select('id feeDateId dueDate amount');

            const paidPayment = await FeeCollection.find({
                academicId: academicId,
                studentId: studentIdVal,
                subFeeCategoryId: item.subFeeCategoryId,
                deletedDate: null
            }).select('id feeDateId dueDate amount');
            const amountSum = paidPayment.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount ?? 0), 0);
            const feeDateIds = payment.map(item => item?.feeDateId);

//GET SUB FEE CATEGORY
            const subFeeCategoryDataVal = await FeeCategory.findOne({
                id: item.subFeeCategoryId,
                deletedDate: null
            })
                .select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');
            const feeDateCount = await FeeDate.countDocuments({
                id: {'$nin': feeDateIds ?? []},
                subFeeCategoryId: subFeeCategoryDataVal.id,
                deletedDate: null
            });
            let singleAmount = parseFloat(subFeeCategoryDataVal.amount);

            let fineAmountValue = 0;
            if (subFeeCategoryDataVal) {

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
                                    singleAmount = singleAmount - parseFloat(deductionAmount);
                                } else {
                                    const deductionAmountVal = singleAmount * deductionAmount / 100;
                                    singleAmount = singleAmount - parseFloat(deductionAmountVal);
                                }
                            } else {

                            }
                        }
                    }
                }

                totalAmount = parseInt(feeDateCount) * singleAmount;

                //GET FEE DATE LIST
                const feeDates = await FeeDate.find({
                    id: {'$nin': feeDateIds ?? []},
                    subFeeCategoryId: item.subFeeCategoryId,
                    deletedDate: null
                }).select('id dueDate');
                //CHECK
                let feeTypes = [];
                for (let j = 0; j < feeDates.length; j++) {
                    const paidPayment = await FeeCollection.find({
                        academicId: academicId,
                        feeDateId: feeDates[j].id,
                        studentId: studentIdVal,
                        subFeeCategoryId: item.subFeeCategoryId,
                        deletedDate: null
                    }).select('id feeDateId amount');
                    const partialPayment = paidPayment.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
                    const unPaid = singleAmount - partialPayment;

                    feeTypes.push({
                        i: feeDates[j].id,
                        dd: feeDates[j].dueDate,
                        pa: partialPayment??0,
                        up: unPaid??0,
                    })
                }
                let isCompleted = false;
                if (feeTypes.length === 0) {
                    isCompleted = true;
                }
                const dt = new Date();
                let year = dt.getFullYear();
                let month = ("0" + (dt.getMonth() + 1)).slice(-2)
                let day = ("0" + dt.getDate()).slice(-2);
                const todayDate = year + '-' + month + '-' + day;
                const filterConditions = {
                    subFeeCategoryId: item.subFeeCategoryId,
                    deletedDate: null,
                    dueDate: { '$lt': todayDate }
                };

// Check if `feeDateIds` exists and is an array
                if (Array.isArray(feeDateIds) && feeDateIds.length > 0) {
                    filterConditions.id = { '$nin': feeDateIds };
                }
                const dueDates = await FeeDate.find(filterConditions).select('id dueDate amount');
                const dueDateIdArr = dueDates.map(item => item?.id);

                const payment = await FeeCollection.find({
                    feeDateId: {'$in' : dueDateIdArr},
                    academicId: academicId,
                    studentId: studentIdVal,
                    isCompleted: false,
                    subFeeCategoryId: item.subFeeCategoryId,
                    deletedDate: null
                }).select('id feeDateId dueDate amount');
                let partialPayment = 0;
                if (payment) {
                    partialPayment = payment.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
                }

                const dueDateLength = dueDates.length;
                const singleDueAmount = parseInt(dueDateLength) * singleAmount;
                dueAmount = parseFloat(singleDueAmount) + parseFloat(dueAmount) - parseFloat(partialPayment);

                if (dueAmount > 0) {
                    isCompleted = false;
                }

                const dueFeeDates = await FeeDate.find({
                    id: {'$nin': feeDateIds ?? []},
                    subFeeCategoryId: item.subFeeCategoryId,
                    deletedDate: null,
                    dueDate: {'$lt': todayDate}
                }).select('id dueDate amount');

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
                result.push({
                    i: item.id,
                    sfci: item.subFeeCategory?.id || '',
                    sfc: item.subFeeCategory?.name || '',
                    ft: feeTypes.sort((a, b) => new Date(a.dd) - new Date(b.dd)),
                    fdc: feeDateCount,
                    ic: isCompleted,
                    aa: singleAmount,
                    da: dueAmount,
                    a: totalAmount,
                    fi: fineAmountValue,
                    pa: amountSum,
                    fc: item.feeCategory?.name || '',
                    ff: item.feeForVal
                })
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.feeCollection = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }
        const classId = req.query.ci;
        const divId = req.query.di;
        const studentId = req.query.si;
        const studentPhrase = req.query.s;
        if (!studentId && !studentPhrase) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([], { totalItems : 0 }));
        }
        const studentIdVal = studentId??studentPhrase;
        let limit = 0, skip = 0;
        let query = {
            academicId: academicId,
            orgId: orgId,
            deletedDate: null,
            isCompleted: false
        };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (studentPhrase) {
            query.studentId = studentPhrase;
        } else if (classId && divId && studentId) {
            query.studentId = studentId;
        }
        const fields = 'id feeTerm amount discount subFeeCategoryId createdDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);
        let totalAmount = 0;
        const list = await FeeCollection.find(query)
            .select(fields)
            .populate('subFeeCategory')
            .populate('feeWaiverCategory')
            .populate('student', 'firstName middleName lastName')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await FeeCollection.countDocuments(query).exec();
        const studentData = await Student.findOne({ id : studentIdVal }).select('feeWaiverCategory');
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
                    pa: parseFloat(feeTerm[p].paidAmount??0) - parseFloat(feeTerm[p].discountAmount??0)
                })
            }
            const paidAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.pa??0), 0);
            const fineAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fa??0), 0);
            const discountAmount = feeTerms.reduce((sum, item) => parseFloat(sum) + parseFloat(item.dia??0), 0);
            //const paidAmountVal = paidAmount + discountAmount;
            const paidAmountVal = paidAmount + fineAmount - discountAmount;
            let dueAmountObj = await sumDueAmount(feeTerms);
            let dueAmountVal = dueAmountObj?.totalDueAmount;
            let dueAmountCount = dueAmountObj?.filteredTermsCount;
            const unpaidCount = await countUnpaidTerms(feeTerms);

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
                            }
                        }
                    }
                } else {
                    for (let j = 0; j < feeTerms.length; j++) {
                        feeTerms[j]['ta'] = parseFloat(singleAmount)??feeTerms[j].a;
                        feeTerms[j]['ua'] = parseFloat(feeTerms[j]['ta']) - (parseFloat(feeTerms[j]['pa']??0) + parseFloat(feeTerms[j]['dia']??0));
                    }
                }

                let isCompleted = await checkCompletion(feeTerms);
                result.push({
                    i: item.id,
                    sfci: item.subFeeCategory?.get('id') || '',
                    sfc: item.subFeeCategory?.get('name') || '',
                    ft: feeTerms,
                    fdc: feeDateCount,
                    ic: isCompleted,
                    aa: singleAmount,
                    da: dueAmount,
                    a: totalAmount,
                    fi: fineAmountValue,
                    dia: item.discount,
                    pa: paidAmountVal,
                    fc: feeCat?.name || ''
                })
            }
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.getReceiptNumber = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const orgData = await Organization.findOne({ id : orgId }).select('receiptCount');
        const receiptCount = orgData.receiptCount??0;
        const newReceiptCount = parseInt(receiptCount) + 1;

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            r : newReceiptCount
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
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

exports.paymentList = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }

        const studentId = req.query.si;
        const student = await Student.findOne({ id : studentId }).select('_id');
        let limit = 0, skip = 0;
        let query = { isCancelled : false, linkedStudent : student?._id, /*academicId: academicId,*/ orgId: orgId, deletedDate: null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id receiptNumber amount paymentDate fine discount note type chequeNumber createdDate';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await Payment.find(query)
            .select(fields)
            .populate('feeDate')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const total = list.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
        const fa = list.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fine??0), 0);
        const ta = parseFloat(total) + parseFloat(fa);
        const totalItems = await Payment.countDocuments(query).exec();

        let result = [];
        for (let i = 0; i < list.length; i++) {
            const feeDate = list[i].feeDate;
            const subFeeCatId = feeDate?.get('subFeeCategoryId');
            const subFeeCatData = await FeeCategory.findOne({ id : subFeeCatId }).select('name feeType');

            const item = list[i];
            result.push({
                i: item.id,
                r: item.receiptNumber,
                sfc: subFeeCatData?.name??'',
                ft: subFeeCatData?.feeType??'',
                a: item.amount??0,
                pd: item.paymentDate??'',
                f: item.fine??0,
                d: item.discount??0,
                m: item.type??'',
                ch: item.chequeNumber??'',
                n: item.note??'',
                dd: item.feeDate?.get('dueDate')??''
            })
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { ta, totalItems }));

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
            academicId = academicData.id;
            academicName = academicData.name;
        }

        const studentId = req.query.si;
        const studentData = await Student.findOne({ id : studentId }).
        select('id _id firstName middleName lastName rollNo regNo guardianName').
        populate('class', 'name').
        populate('division', 'name');
        const studentArr = {
            i : studentData.id,
            n : [studentData?.firstName, studentData?.middleName, studentData?.lastName].filter(Boolean).join(' '),
            ro : studentData.rollNo,
            rn : studentData.regNo,
            gn : studentData.guardianName,
            c : studentData.class.get('name'),
            d : studentData.division?.get('name'),
        }
        const ids = req.query.i;
        const idArr = ids.split(',');
        let limit = 0, skip = 0;
        const isDeleted = req.query.isDeleted;
        let query = { id : {'$in' : idArr}, linkedStudent : studentData._id, academicId: academicId, orgId: orgId, deletedDate: null };
        if (!isDeleted) {
            query.isCancelled = false
        } else {
            query.isCancelled = true;
        }

        const fields = 'id feeDateId receiptNumber note amount paymentDate fine discount type';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await Payment.find(query)
            .select(fields)
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalAmount = list.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
        const totalFine = list.reduce((sum, item) => parseFloat(sum) + parseFloat(item.fine??0), 0);
        const totalDiscount = list.reduce((sum, item) => parseFloat(sum) + parseFloat(item.discount??0), 0);

        let result = [];
        for (const item of list) {
            const feeDateId = item.feeDateId ?? 0;
            const feeCollectionData = await FeeCollection.findOne({
                studentId: studentId,
                'feeTerm.termId': feeDateId,
                deletedDate: null
            }).select('feeTerm').populate('subFeeCategory');

            if (!feeCollectionData || !feeCollectionData.subFeeCategory) continue;

            const fine = parseFloat(item.fine ?? 0);
            const amount = parseFloat(item.amount ?? 0);
            const discount = parseFloat(item.discount ?? 0);
            const subFeeCategoryId = feeCollectionData.subFeeCategory.get('id');

            // Check if an item with the same subFeeCategoryId already exists in the result array
            const existingEntry = result.find(resItem => resItem.sfci === subFeeCategoryId);

            if (existingEntry) {
                // If an entry exists, sum the amount and update the existing entry
                existingEntry.a += amount;
                existingEntry.f += fine;
                existingEntry.d += discount;
            } else {
                // If no entry exists, push a new entry into the result array
                result.push({
                    i: item.id,
                    sfci: subFeeCategoryId,
                    sfc: feeCollectionData.subFeeCategory.get('name'),
                    ft: feeCollectionData.subFeeCategory.get('feeType'),
                    a: amount,
                    m: item.type,
                    pd: item.paymentDate ?? '',
                    r: item.receiptNumber ?? '',
                    n: item.note ?? '',
                    f: fine,
                    d: discount
                });
            }
        }

        const totalAmountVal = totalAmount + totalFine - totalDiscount;
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            sd: studentArr,
            ac: academicName,
            l : result,
            ta: totalAmount??0,
            fa: totalFine??0,
            td: totalDiscount??0,
            tav: totalAmountVal??0,
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.deleteReceipt = async (req, res) => {
    try {

        const id = req.params.id;
        const studentId = req.params.sid;
        const paymentData = await Payment.findOne({ id : id, deletedDate : null }).select('feeDateId');
        const feeDateId = paymentData.feeDateId;
        const feeCollectionData = await FeeCollection.findOne({ studentId : studentId, 'feeTerm.termId' : feeDateId, deletedDate : null }).select('feeTerm');

        if (feeCollectionData) {
            const feeTerms = feeCollectionData.feeTerm;

            // Find the specific term by termId
            const termIndex = feeTerms.findIndex(item => item.termId === feeDateId);

            // Update the term's properties
            feeTerms[termIndex] = {
                ...feeTerms[termIndex],
                isPaid: false,
                isFinePaid: false,
                paidAmount: 0,
                fineAmount: 0,
                deductionAmount: 0,
                discountAmount: 0
            };

            // Re-assign the modified array back to the document
            feeCollectionData.feeTerm = feeTerms;
            await feeCollectionData.save();
        }
        //Remove from fee collection and payment
        const dataToUpdate = {
            remark: req.body.re,
            isCancelled: true,
            cancelledDate: new Date(),
            cancelledBy: req.user.id
        }
        await Payment.findOneAndUpdate({ id: id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
            m: "Receipt deleted successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.deletedReceiptReport = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        let academicId = req.query.ai;
        if (!academicId) {
            const academicData = await getLatestAcademicYear(orgId);
            academicId = academicData.id;
        }
        let classId = req.query.ci;
        let divId = req.query.di;
        let studentId = req.query.si;

        if (!studentId || req.query.sp) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse([], { totalItems : 0 }));
        }
        if (!studentId && req.query.sp) {
            const studentData = await Student.findOne({ id : req.query.sp }).select('classId divisionId');
            classId = studentData.classId;
            divId = studentData.divisionId;
            studentId = req.query.sp;
        }

        const studentData = await Student.findOne({ id : studentId }).select('_id');
        let limit = 0, skip = 0, searchString = '';
        const query = {
            academicId,
            orgId,
            isCancelled: true,
            ...(studentId ? { linkedStudent : studentData._id } : {}) // Add studentId only if it exists
        };
        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }

        const fields = 'id amount receiptNumber fine discount paymentDate cancelledDate cancelledBy remark';
        const order = { createdDate: -1 };

        logger.debug(`Constructed query: ${JSON.stringify(query, null, 4)}`);

        const list = await Payment.find(query)
            .select(fields)
            .populate('feeDate', 'id subFeeCategoryId dueDate')
            .sort(order)
            .limit(limit)
            .skip(skip)
            .exec();

        const totalItems = await Payment.countDocuments(query).exec();

        let result = [];
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const feeDate = item.feeDate;
            const dueDate = feeDate?.get('dueDate');
            const subFeeCatId = feeDate?.get('subFeeCategoryId');
            const subFeeCatData = await FeeCategory.findOne({ id : subFeeCatId }).select('name feeType');
            const cancelledBy = item.cancelledBy;
            const cancelledByData = await User.findOne({id: cancelledBy}).select('firstName lastName');

            result.push({
                i: item.id,
                a: item.amount,
                due: dueDate,
                sfc: subFeeCatData?.name || '',
                r: item.receiptNumber,
                f: item.fine,
                d: item.discount,
                pd: item.paymentDate,
                re: item.remark,
                dd: item.cancelledDate,
                db: [cancelledByData?.firstName, cancelledByData?.lastName].filter(Boolean).join(' ')
            })
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, { totalItems }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.saveQuickPayment = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const method = req.body.m;
        const studentId = req.body.si.split(',');
        const orgData = await Organization.findOne({ id : orgId }).select('receiptCount');
        const note = req.body.n;
        const paymentDate = req.body.pd;
        const subFeeCat = req.body.sfc;
        const existReceiptCount = parseInt(orgData.receiptCount);
        const receiptNumber = existReceiptCount + 1;

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        let feeDates = {};
        let feeCollectionIds = [];
        const feeDateIds = req.body.fdi;

        let totalAmount = 0;
        let totalFine = 0;
        let totalDiscount = 0;
        for (let i = 0; i < studentId.length; i++) {
            const studentData = await Student.findOne({id: studentId[i]}).select('id _id classId divisionId');
            if (studentData.id) {
                const subFeeCatData = await FeeCategory.findOne({
                    id: subFeeCat,
                    deletedDate: null
                }).select('id _id amount parentId').populate('feeCategory', 'receiptNoPrefix');
                const receiptNoPrefix = subFeeCatData.feeCategory.get('receiptNoPrefix') ?? '';

                const feeDateVal = await FeeDate.findOne({id: feeDateIds, deletedDate: null}).select('_id id dueDate amount');
                const feeCollectionData = await FeeCollection.find({
                    deletedDate: null,
                    studentId: studentId,
                    academicId: academicId,
                    feeDateId: feeDateIds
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

                const saveReq = new FeeCollection({
                    id: getUuid(),
                    orgId: orgId,
                    academicId: academicId,
                    isQuick: true,
                    parentId: feeCollectionData?.id,
                    isCompleted: true,
                    subFeeCategory: subFeeCatData._id,
                    subFeeCategoryId: subFeeCatData.id,
                    feeCategoryId: subFeeCatData.parentId,
                    amount: unPaidAmount,
                    feeDate: feeDateVal._id,
                    feeDateId: feeDateVal.id,
                    paymentDate: req.body.pd,
                    studentId: studentId[i],
                    classId: studentData?.classId,
                    divisionId: studentData?.divisionId,
                    student: studentData?._id,
                    receipt: receiptNoPrefix + receiptNumber,
                    isActive: true,
                    deletedDate: null,
                    createdBy: req.user.id,
                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                });
                const savedItem = await saveReq.save();
                feeCollectionIds.push(savedItem.id);
                //SAVE TO PAYMENT
                const savePaymentReq = new Payment({
                    id: getUuid(),
                    orgId: orgId,
                    reference: 'STUDENT_FEE',
                    referenceId: savedItem.id,
                    linkedUser: studentData._id,
                    linkedStudent: studentData._id,
                    type: method,
                    note: note,
                    amount: feeDates.amount,
                    paymentDate: paymentDate,
                    receiptNumber: receiptNoPrefix + receiptNumber,
                    paymentType: 'INCOME',
                    isActive: true,
                    deletedDate: null,
                    createdBy: req.user.id,
                    createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
                });
                const paymentData = await savePaymentReq.save();
                await FeeCollection.findOneAndUpdate({id: savedItem.id}, {
                    $set: {
                        paymentId: paymentData.id,
                        payment: paymentData._id,
                        amount: unPaidAmount,
                        fine: fine
                    }
                }, {new: true, upsert: false, useFindAndModify: false}).exec()
            }
        }
        await Organization.findOneAndUpdate({ id: req.user.orgId }, { $set: {receiptCount : parseInt(existReceiptCount) + 1} }, { new: true, upsert: false, useFindAndModify: false }).exec();

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Fee has been collected successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAdd", exception.message));
    }

}

//CMS
exports.addPayment = async (req, res) => {
    try {

         const orgId = req.user.orgId;
        //let amount = req.body.a??'1';
        let amount = 0;
        let totalAmount = 0;
        let fineSum = 0;
        let discountSum = 0;
        let amountValue = 0;
        let feeDates = {};
        const schoolId = '65b0e6193e9f76a9694d84a9';
        const dataVal = req.body.d;
        const sign = 'eyJhbGciOiJIUzI1NiJ9.eyJzY2hvb2xfaWQiOiI2NWIwZTYxOTNlOWY3NmE5Njk0ZDg0YTkiLCJhbW91bnQiOiIxIiwiY2FsbGJhY2tfdXJsIjoiaHR0cHM6Ly9nb29nbGUuY29tIn0.rI7Y7mxDO1Nl7HNUGAw-YouLZe2c3P1UR5uOCrCA33U';
        const axios = require('axios');
        const bearerToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0cnVzdGVlSWQiOiI2NWIwZTU1MmRkMzE5NTBhOWI0MWM1YmEiLCJJbmRleE9mQXBpS2V5Ijo2LCJpYXQiOjE3MTE2MjIyNzAsImV4cCI6MTc0MzE3OTg3MH0.Rye77Dp59GGxwCmwWekJHRj6edXWJnff9finjMhxKuw';

        //TAKE LATEST ACADEMIC YEAR ID
        const academicData = await getLatestAcademicYear(orgId);
        const academicId = academicData.id;
        const studentId = req.body.si;

        for (let i = 0; i < dataVal.length; i++) {
            const amountVal = dataVal[i].a;
            const fine = dataVal[i].f;
            const discount = dataVal[i].d??0;
            if (amountVal > 0) {
                amountValue = totalAmount + amountVal;
                amount = parseFloat(amount) + amountValue;
            } else {
                const feeDateId = dataVal[i].fdi;
                const feeAllocationData = await FeeAllocation.findOne({ id : dataVal[i].i })
                    .select('amount')
                    .populate('feeCategory', 'name')
                    .populate('subFeeCategory', 'name id')
                    .exec();
                const payment = await FeeCollection.find( { academicId : academicId, studentId : studentId, subFeeCategoryId : dataVal[i].sfc, deletedDate : null, isCompleted : true }).select('id feeDateId dueDate');
                const feeDateIds = payment.map(item => item?.feeDateId);

                //GET FEE DATE LIST
                if (feeDateId) {
                    let feeDateIdArr = feeDateId.split(',');
                    feeDates = await FeeDate.find( { id : {'$nin' : feeDateIds??[]}, id : {'$in' : feeDateIdArr??[]}, deletedDate : null }).select('_id id dueDate amount');
                } else {
                    feeDates = await FeeDate.find( { /*id : {'$nin' : feeDateIds??[]},*/ subFeeCategoryId : dataVal[i].sfc, deletedDate : null }).select('_id id dueDate amount');
                }
                const amountSum = feeDates.reduce((sum, item) => parseFloat(sum) + parseFloat(item.amount??0), 0);
                amountValue = totalAmount + amountSum;
                amount = parseFloat(amount) + amountValue;
            }
            fineSum = parseFloat(fineSum) + parseFloat(fine);
            discountSum = parseFloat(discountSum) + parseFloat(discount??0);
        }

        amount = amount + fineSum - discountSum;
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
async function updateTotalTerms(subFeeCategoryId, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount, singleDiscount) {

    for (const item of feeTerms) {
        // GET FINE FROM SUB FEE CATEGORY
        const subFeeCategoryData = await FeeCategory.findOne({
            id: subFeeCategoryId,
            isFineAdded: true,
            deletedDate: null
        })
            .select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');

        let fineAmountValue = 0;

        if (subFeeCategoryData) {
            const {
                type,
                fineAmount,
                fineType,
                fineIncrementIn,
                days,
                maxFineAmount
            } = subFeeCategoryData;

            let totalMonthVal = 0;

            // If fineType is Incremental
            if (fineType === 'Incremental') {
                feeTerms.forEach((feeTerm) => {
                    const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                    if (totalTerm) {
                        const today = new Date(todayDate);
                        const dueDate = new Date(totalTerm.dueDate); // dueDate from totalTerms
                        const perTerm = parseFloat(totalTerm.amount);
                        const perTermFine = (fineAmount * perTerm) / 100;
                        const isFinePaid = totalTerm.isFinePaid; // isFinePaid from totalTerms

                        // Calculate total months since due date
                        const yearDiff = today.getFullYear() - dueDate.getFullYear();
                        const monthDiff = today.getMonth() - dueDate.getMonth();
                        const totalMonths = yearDiff * 12 + monthDiff + 1;
                        totalMonthVal += totalMonths;

                        if (fineIncrementIn === 'Monthly' && today > dueDate && !isFinePaid) {
                            // Apply fine logic based on type
                            if (type === 'Amount') {
                                feeTerm['f'] = fineAmount;
                                fineAmountValue = totalMonthVal * fineAmount;
                            } else {
                                feeTerm['f'] = perTermFine;
                                fineAmountValue = totalMonthVal * perTermFine;
                            }
                        } else {
                            // Calculate interval for non-monthly fine increment
                            const diffInTime = today - dueDate;
                            const diffInDays = Math.floor(diffInTime / (1000 * 60 * 60 * 24));
                            let interval = Math.floor(diffInDays / days) + 1;

                            if (today > dueDate && !isFinePaid) {
                                let fineTotal;
                                if (type === 'Amount') {
                                    fineTotal = interval * fineAmount;
                                } else {
                                    fineTotal = interval * perTermFine;
                                }

                                // Ensure fineTotal doesn't exceed maxFineAmount
                                fineTotal = Math.min(fineTotal, maxFineAmount);

                                feeTerm['f'] = fineTotal;
                                fineAmountValue += fineTotal;
                            }
                        }

                        // Update total amount for feeTerm
                        feeTerm['ta'] = parseFloat(singleAmount) ?? perTerm;
                        feeTerm['da'] = parseFloat(singleDiscount??0);
                    }
                });
            } else {
                // Non-incremental fine logic
                feeTerms.forEach((feeTerm) => {
                    const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                    if (totalTerm) {
                        const today = new Date(todayDate);
                        const dueDate = new Date(totalTerm.dueDate); // dueDate from totalTerms
                        const perTerm = parseFloat(totalTerm.amount);
                        const perTermFine = (fineAmount * perTerm) / 100;
                        const isFinePaid = totalTerm.isFinePaid; // isFinePaid from totalTerms

                        if (today > dueDate && !isFinePaid) {
                            if (type === 'Amount') {
                                feeTerm['f'] = fineAmount;
                                fineAmountValue = feeTerms.length * fineAmount;
                            } else {
                                feeTerm['f'] = perTermFine;
                                fineAmountValue = feeTerms.length * perTermFine;
                            }
                        }

                        // Update total amount for feeTerm
                        feeTerm['ta'] = parseFloat(singleAmount) ?? perTerm;
                        feeTerm['da'] = parseFloat(singleDiscount??0);
                    }
                });
            }
        } else {
            // If no fine data found, just update the total amount
            feeTerms.forEach((feeTerm) => {
                const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                if (totalTerm) {
                    feeTerm['ta'] = parseFloat(singleAmount) ?? parseFloat(totalTerm.amount);
                    feeTerm['f'] = 0; // No fine
                    feeTerm['da'] = parseFloat(singleDiscount??0);
                }
            });
        }
    }

    // Update totalTerms based on feeTerms
    totalTerms.forEach(totalTerm => {
        const feeTerm = feeTerms.find(f => f.i === totalTerm.id);
        if (feeTerm) {
            totalTerm.paidAmount = feeTerm.ta;
            totalTerm.isFinePaid = true;
            totalTerm.isPaid = true;
            totalTerm.deductionAmount = deductionAmount;
            totalTerm.discountAmount = feeTerm.da||0;
            totalTerm.fineAmount = feeTerm.fa || feeTerm.f;
        }
    });

    return totalTerms;
}

async function updateTotalTermsAmount(subFeeCategoryId, feeTerms, totalTerms, singleAmount, todayDate, deductionAmount) {
    for (const item of feeTerms) {
        // GET FINE FROM SUB FEE CATEGORY
        const subFeeCategoryData = await FeeCategory.findOne({
            id: subFeeCategoryId,
            isFineAdded: true,
            deletedDate: null
        })
            .select('id feeType type fineAmount amount fineType fineIncrementIn days maxFineAmount');

        if (subFeeCategoryData) {
            const {
                fineType,
            } = subFeeCategoryData;

            // If fineType is Incremental
            if (fineType === 'Incremental') {
                feeTerms.forEach((feeTerm) => {
                    const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                    if (totalTerm) {
                        const perTerm = parseFloat(totalTerm.amount);
                        feeTerm['ta'] = parseFloat(singleAmount) ?? perTerm;
                        feeTerm['fa'] = parseFloat(feeTerm.f??totalTerm.fineAmount??0);
                    }
                });
            } else {
                // Non-incremental fine logic
                feeTerms.forEach((feeTerm) => {
                    const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                    if (totalTerm) {
                        const perTerm = parseFloat(totalTerm.amount);
                        feeTerm['ta'] = parseFloat(singleAmount) ?? perTerm;
                        feeTerm['fa'] = parseFloat(feeTerm.f??totalTerm.fineAmount??0);
                    }
                });
            }
        } else {
            // If no fine data found, just update the total amount
            feeTerms.forEach((feeTerm) => {
                const totalTerm = totalTerms.find(t => t.id === feeTerm.i); // Match with totalTerms
                if (totalTerm) {
                    feeTerm['ta'] = parseFloat(singleAmount) ?? parseFloat(totalTerm.amount);
                    feeTerm['fa'] = parseFloat(feeTerm.f??totalTerm.fineAmount??0);
                }
            });
        }
    }

    // Update totalTerms based on feeTerms
    totalTerms.forEach(totalTerm => {
        const feeTerm = feeTerms.find(f => f.i === totalTerm.id);
        if (feeTerm) {
            totalTerm.payableAmount = feeTerm.ta;
            totalTerm.fineAmount = feeTerm.fa;
            totalTerm.isFinePaid = true;
            totalTerm.deductionAmount = deductionAmount;
        }
    });

    return totalTerms;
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

async function completeCollection(feeCollectionId) {
    const payment = await FeeCollection.findOne({
        id: feeCollectionId,
        deletedDate: null
    }).select('id feeTerm');
    const feeTerm = payment.feeTerm;

// Count how many feeTerms have amount === paidAmount
    const matchedAmountCount = feeTerm.filter(item => item.amount === item.paidAmount).length;
    const matchedPaidCount = feeTerm.filter(item => item.isPaid === true).length;

// If all feeTerms have amount === paidAmount, update isCompleted
    if (matchedAmountCount === feeTerm.length || matchedPaidCount === feeTerm.length) {
        await FeeCollection.updateOne(
            {id: feeCollectionId},
            {$set: {isCompleted: true}}
        );
    }
}
