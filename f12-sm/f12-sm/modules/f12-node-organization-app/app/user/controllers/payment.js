const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../../f12-node-user-app/utils/logger');
const {getUuid} = require('../../../../f12-node-user-app/utils/database-util');
const Payment = require("../../../models/Payment");
const OrganizationMemberLink = require("../../../models/OrganizationMemberLink");
const Organization = require("../../../models/Organization");
const User = require("../../../../f12-node-user-app/models/User");
const {sendMessage, getFcmToken, addToNotificationLog} = require("../../../../f12-node-user-app/utils/notification-util");
const {sendByToken} = require("../../../../f12-node-user-app/utils/fb-notification");
const logger = new Logger(process.env.LOG_LEVEL);

exports.addPayment = async (req, res) => {
    try {

        const orgId = req.user.orgId??req.body.orgId;
        const orgData = await Organization.findOne({ id : orgId }).select('name');
        const orgName = orgData.name;
        const type = req.body.type;
        const head = req.body.head;
        const reference = req.body.reference;
        const referenceId = req.body.referenceId;
        const amount =  req.body.amount;
        const description =  req.body.description;
        const title =  req.body.title;
        const paymentDate =  req.body.paymentDate;
        const userId =  req.body.userId;

        if (amount) {
            let paymentQuery = { deletedDate : null, isBill : false };
            if (reference) {
                paymentQuery.reference = reference;
            }
            if (referenceId) {
                paymentQuery.referenceId = referenceId;
            }
            const paymentData = await Payment.findOne(paymentQuery).select('id balance').sort({ createdDate : -1 });
            let balance = 0;
            if (paymentData) {
                balance = paymentData.balance;
            }

            let balanceAmount = 0;
            if (type === 'INCOME') {
                balanceAmount = parseFloat(balance) + parseFloat(amount);
            } else {
                balanceAmount = parseFloat(balance) - parseFloat(amount);
            }
            let userData = {};
            if (userId) {
                userData = await User.findOne({ id : userId }).select('_id profile phoneNumber');
            }
            const paymentReq = new Payment({
                id: getUuid(),
                orgId: orgId,
                type: type,
                head: head,
                reference: reference,
                referenceId: referenceId,
                description: description,
                linkedUser: userData?._id??null,
                title: title,
                paymentDate: paymentDate,
                amount: amount,
                balance: balanceAmount,
                lastUpdatedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
                createdDate: new Date(),
                deletedDate: null,
                createdBy: req.user.id
            });
            await paymentReq.save();
            const addedByUser = await User.findOne({ id : req.user.id }).select('profile');
            const addedByFirstName = addedByUser?.profile?.get('firstName');
            const addedByLastName = addedByUser?.profile?.get('lastName');
            let addedBy = addedByFirstName;
            if (addedByLastName) {
                addedBy = addedByFirstName+' '+addedByLastName;
            }
            if (head === 'MEMBERSHIP') {
                const memberPeriod = await OrganizationMemberPeriod.findOne({
                    orgId: orgId,
                    deletedDate: null,
                    isActive: true,
                    'users.id': referenceId
                }).select('id users').select('users');
                const user = await User.findOne({id: referenceId}).select('id profile phoneNumber');
                const membershipAmount = user.profile.get('membershipAmount');
                const data = memberPeriod.users;
                if (type === 'INCOME') {
                    Object.entries(data).forEach(([key, value]) => {
                        if (value.id === referenceId) {
                            const paidAmount = value.paidAmount.toString();
                            let sum = parseFloat(paidAmount) + parseFloat(amount);
                            if (!paidAmount) {
                                sum = parseFloat(amount);
                            }
                            let isCompleted = false;
                            if (parseFloat(sum) === parseFloat(membershipAmount) ){
                                isCompleted = true;
                            }
                            data[key].isCompleted = isCompleted;
                            data[key].paidAmount = sum;
                        }
                    });
                } else {
                    Object.entries(data).forEach(([key, value]) => {
                        if (value.id === referenceId) {
                            const paidAmount = value.paidAmount.toString();
                            const sum = parseFloat(paidAmount) - parseFloat(amount);
                            let isCompleted = false;
                            if (parseFloat(sum) >= parseFloat(membershipAmount) ){
                                isCompleted = true;
                            }
                            data[key].isCompleted = isCompleted;
                            data[key].paidAmount = sum;
                        }
                    });
                }

                const firstName = user?.profile?.get('firstName');
                const lastName = user?.profile?.get('lastName');
                let userName = firstName;
                if (lastName) {
                    userName = firstName+' '+lastName;
                }

                const whatsAppPhone = user.phoneNumber.slice(1);
                let paidAmount = 0.00;
                if (memberPeriod) {
                    const data = memberPeriod.users;
                    Object.entries(data).forEach(([key, value]) => {
                        if (value.id === user.id) {
                            paidAmount = value.paidAmount.toString();
                        }
                    });
                }
                const userBalanceAmount = parseFloat(membershipAmount) - parseFloat(paidAmount);
                const sendMessageVal = `Hi ${userName},%0aWe have received your payment.%0a`+
                    'Account : '+ head +'%0a'+
                    'Association : '+ orgName +'%0a'+
                    'Amount Paid : '+ Number(amount).toFixed(2) +'%0a'+
                    'Balance Amount : '+ Number(userBalanceAmount).toFixed(2) +'%0a'+
                    'Added By : '+ addedBy +'%0a'+
                    'Thank You';
                await sendMessage(whatsAppPhone, sendMessageVal);

                //Push notification
                const fcmToken = await getFcmToken([user._id], 'fee_paid');
                if (fcmToken.length > 0) {
                    const data = {
                        'action_reference': 'MEMBERSHIP_PAID_NOTIFICATION',
                        'action_reference_id': user.id,
                        'userName': userName
                    };
                    const notification = {
                        'title': 'Membership amount received',
                        'body': 'Membership amount received by ' + addedBy
                    };

                    await sendByToken(fcmToken, data, notification);
                    await addToNotificationLog(user.id, orgId, 'MEMBERSHIP_PAID_NOTIFICATION', user.id, 'Membership amount paid', 'Membership amount received by ' + addedBy, req.user.id, 'log');
                }
            }
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Payment Updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToUpdate", exception.message));
    }
}

exports.deletePayment = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const id =  req.params.id;

        if (id) {
            const paymentData = await Payment.findOne({
                id: id,
                deletedDate: null,
            }).select('id balance amount type');
            const latestPayment = await Payment.findOne({
                deletedDate: null
            }).select('id balance amount type').sort({ createdDate : -1 });
            logger.debug(paymentData);
            logger.debug("--------");
            logger.debug(latestPayment);
            return false;

            let balance = 0;
            if (paymentData) {
                balance = paymentData.balance;
            }
            const type = paymentData.type;
            const amount = paymentData.amount;
            let balanceAmount = paymentData.balance;

            if (type === 'INCOME') {
                balanceAmount = parseFloat(balance) - parseFloat(amount);
            } else {
                balanceAmount = parseFloat(balance) + parseFloat(amount);
            }
logger.debug(balanceAmount);
            return false;
            const paymentReq = new Payment({
                id: getUuid(),
                orgId: orgId,
                type: type,
                balance: balanceAmount,
                lastUpdatedDate: new Date(),
                createdDate: new Date(),
                deletedDate: null,
                createdBy: req.user.id
            });
            await paymentReq.save();
            if (head === 'MEMBERSHIP') {
                const memberPeriod = await OrganizationMemberPeriod.findOne({
                    orgId: orgId,
                    deletedDate: null,
                    isActive: true,
                    'users.id': referenceId
                }).select('id users').select('users');
                const user = await User.findOne({id: referenceId}).select('id profile');
                const membershipAmount = user.profile.get('membershipAmount');
                const data = memberPeriod.users;
                if (type === 'INCOME') {
                    Object.entries(data).forEach(([key, value]) => {
                        if (value.id === referenceId) {
                            const paidAmount = value.paidAmount.toString();
                            const sum = parseFloat(paidAmount) + parseFloat(amount);
                            let isCompleted = false;
                            if (parseFloat(sum) === parseFloat(membershipAmount) ){
                                isCompleted = true;
                            }
                            data[key].isCompleted = isCompleted;
                            data[key].paidAmount = sum;
                        }
                    });
                } else {
                    Object.entries(data).forEach(([key, value]) => {
                        if (value.id === referenceId) {
                            const paidAmount = value.paidAmount.toString();
                            const sum = parseFloat(paidAmount) - parseFloat(amount);
                            let isCompleted = false;
                            if (parseFloat(sum) >= parseFloat(membershipAmount) ){
                                isCompleted = true;
                            }
                            data[key].isCompleted = isCompleted;
                            data[key].paidAmount = sum;
                        }
                    });
                }
                await OrganizationMemberPeriod.findOneAndUpdate(
                    {
                        id: memberPeriod.id,
                        "users.id": referenceId
                    },
                    {
                        $set: {'users': data}
                    }
                );
            }
        }
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Payment Updated successfully"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToUpdate", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        let startDay = null;
        let endDay = null;
        const orgId = req.user.orgId??req.query.orgId;
        const type = req.query.type;

        let limit = 0, skip = 0, searchString = '', query = { orgId : orgId, deletedDate : null, isBill : { '$ne' : true } };

        if (req.query.limit && parseInt(req.query.limit) > 0) {
            limit = parseInt(req.query.limit);
        }
        if (req.query.pageNumber && parseInt(req.query.pageNumber) > 0) {
            skip = parseInt(req.query.pageNumber) * limit;
        }
        if (req.query.search) {
            searchString = req.query.search.trim();
            query.title = new RegExp(searchString, 'i');
        }
        if (req.query.head) {
            query.head = req.query.head.trim();
        }
        if (req.query.reference) {
            query.reference = req.query.reference;
        }
        if (req.query.referenceId) {
            query.referenceId = req.query.referenceId;
        }
        let yesterday = '';
        if (req.query.startDate || req.query.endDate) {
            const tomorrow = new Date(req.query.endDate);
            tomorrow.setDate(new Date(req.query.endDate).getDate() + 1);
            if (req.query.startDate && req.query.endDate) {
                query.createdDate = {'$gte': req.query.startDate, '$lte': tomorrow};
            }
            else if (req.query.startDate) {
                query.createdDate = {'$gte': req.query.startDate};
            }
            else if (req.query.endDate) {
                query.createdDate = {'$lte': tomorrow};
            }
            yesterday = new Date(req.query.startDate);
        } else if (!req.query.head) {
            if (type !== 'cms') {
                let curr = new Date;
                const firstDayMonth = new Date(curr.getFullYear(), curr.getMonth(), 1);
                const lastDayMonth = new Date(curr.getFullYear(), curr.getMonth() + 1, 0);
                const firstYearMonth = firstDayMonth.getFullYear();
                const firstMonthMonth = ("0" + (firstDayMonth.getMonth() + 1)).slice(-2);
                const firstDateMonth = ("0" + firstDayMonth.getDate()).slice(-2);
                startDay = firstYearMonth + '-' + firstMonthMonth + '-' + firstDateMonth;
                const lastYearMonth = lastDayMonth.getFullYear();
                const lastMonthMonth = ("0" + (lastDayMonth.getMonth() + 1)).slice(-2);
                const lastDateMonth = ("0" + lastDayMonth.getDate()).slice(-2);
                endDay = lastYearMonth + '-' + lastMonthMonth + '-' + lastDateMonth;
                query.createdDate = {'$gte': startDay, '$lte': endDay};
                yesterday = new Date(startDay);
            }
        }

        const order = { createdDate: -1 };
        logger.debug(JSON.stringify(query, null, 4));
        const list = await Payment.find(query).sort({ createdDate: -1 }).limit(limit).skip(skip).populate('linkedUser').exec();
        const totalItems = await Payment.countDocuments(query).exec();

        let currentBalance = '0.00';
        let openingBalance = '0.00';
        let closingBalance = '0.00';
        if (type !== 'cms') {
            let openingQuery = {
                orgId: orgId,
                deletedDate: null
            }
            if (yesterday) {
                const yesterdayYear = yesterday.getFullYear();
                const yesterdayMonth = ("0" + (yesterday.getMonth() + 1)).slice(-2);
                const yesterdayDay = ("0" + yesterday.getDate()).slice(-2);
                yesterday = yesterdayYear + '-' + yesterdayMonth + '-' + yesterdayDay;
                openingQuery.createdDate = {'$lte': yesterday};
            }
            const openingPayment = await Payment.findOne(openingQuery).sort({ createdDate: -1 }).limit(1).select('balance').exec();
            const closingPayment = await Payment.findOne(query).sort(order).limit(1).select('balance').exec();
            const latestPayment = await Payment.findOne({ orgId : orgId, deletedDate : null }).sort(order).limit(1).select('balance').exec();
            if (latestPayment?.balance) {
                currentBalance = Number(latestPayment?.balance).toFixed(2)??null;
                if (openingPayment) {
                    openingBalance = Number(openingPayment?.balance).toFixed(2) ?? null;
                }
                if (closingPayment) {
                    closingBalance = Number(closingPayment?.balance).toFixed(2) ?? null;
                }
            }
        }

        let responseData = [];
        for (let i = 0; i < list.length; i++) {
            const reference = list[i].reference;
            let name = null;
            switch (reference) {
                case 'PROJECT':
                    const linkedUser = list[i].linkedUser??[];
                    if (linkedUser) {
                        const firstName = linkedUser?.profile?.get('firstName');
                        const lastName = linkedUser?.profile?.get('lastName');
                        name = firstName;
                        if (lastName) {
                            name = firstName+' '+lastName;
                        }
                    }
                    break;
                case 'MEMBERSHIP':
                    const refId = list[i].referenceId;
                    const linkedUserVal = await User.findOne({ id : refId }).select('profile');
                    if (linkedUserVal) {
                        const firstName = linkedUserVal.profile.get('firstName');
                        const lastName = linkedUserVal.profile.get('lastName');
                        name = firstName;
                        if (lastName) {
                            name = firstName+' '+lastName;
                        }
                    }
                    break;
            }

            responseData.push({
                id: list[i].id,
                title: list[i].title,
                paymentDate: list[i].paymentDate,
                description: list[i].description,
                type: list[i].type,
                head: list[i].head,
                userName: name??null,
                amount: Number(list[i].amount).toFixed(2),
                balance: Number(list[i].balance).toFixed(2),
                createdDate: list[i].createdDate
            });
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responseData, {
            totalItems: totalItems,
            currentBalance: currentBalance,
            openingBalance: openingBalance,
            closingBalance: closingBalance,
            startDay: startDay,
            endDay: endDay
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrievePayment", exception.message));
    }
}

exports.memberPeriodCron = async (req, res) => {
    try {

        const orgId = req.user.orgId;
        const orgMembers = await OrganizationMemberLink.find({ orgId : orgId, deletedDate : null, user : {'$ne' : null } }).select('id membershipNumber').populate('user');
        const startingMonth = process.env.STARTING_MONTH;
        const startingDate = process.env.STARTING_DATE;
        const startingYear = new Date().getFullYear();
        const duration = process.env.duration;
        const startDate = startingYear + '-' + startingMonth + '-' + startingDate;
        const startDateTime = new Date(startingYear + '-' + startingMonth + '-' + startingDate);
        const date = new Date(startDateTime);
        const endDate = addMonths(date, parseInt(duration));
        const endDateYear = endDate.getFullYear();
        const endDateMonth = ("0" + (endDate.getMonth() + 1)).slice(-2)
        const endDateDay = ("0" + endDate.getDate()).slice(-2);
        const endDateVal = endDateYear + '-' + endDateMonth + '-' + endDateDay;
        const existPeriod = await OrganizationMemberPeriod.findOne({ orgId : orgId, startDate : startDate, endDate : endDateVal, deletedDate : null });
        if (!existPeriod) {
            let userArr = [];
            for (let i = 0; i < orgMembers.length; i++) {
                if (orgMembers[i].user) {
                    const firstName = orgMembers[i].user.profile.get('firstName');
                    const lastName = orgMembers[i].user.profile.get('lastName');
                    let name = firstName;
                    if (lastName) {
                        name = firstName+' '+lastName;
                    }
                    userArr.push({
                        id: orgMembers[i].user.get('id'),
                        membershipId: orgMembers[i].id,
                        membershipNumber: orgMembers[i].membershipNumber??null,
                        name: name,
                        membershipType: orgMembers[i].user.profile.get('membershipType')??null,
                        membershipAmount: orgMembers[i].user.profile.get('membershipAmount')??null,
                        paidAmount: 0,
                        isCompleted: false
                    })
                }
            }
            if (userArr) {
                const periodReq = new OrganizationMemberPeriod({
                    id: getUuid(),
                    orgId: orgId,
                    users: userArr,
                    startDate: startDate,
                    endDate: endDateVal,
                    isActive: true,
                    lastUpdatedDate: new Date(),
                    createdDate: new Date(),
                    deletedDate: null,
                    createdBy: req.user.id
                });
                await periodReq.save();
            }
        }

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Membership period updated successfully",
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewProject", exception.message));
    }
}

function addMonths(date, months) {
    date.setMonth(date.getMonth() + months);

    return date;
}

exports.view = async (req, res) => {
    try {

        const payment = await Payment.findOne({ id: req.params.id, deletedDate: null });
        if (!payment) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("PaymentNotRetrieved", "Payment could not be fetched", 2));
        } else {
            const reference = payment.reference;
            let name = null;
            switch (reference) {
                case 'PROJECT':
                    const linkedUser = payment.linkedUser ?? [];
                    if (linkedUser) {
                        const firstName = linkedUser.profile?.get('firstName');
                        const lastName = linkedUser.profile?.get('lastName');
                        name = firstName;
                        if (lastName) {
                            name = firstName + ' ' + lastName;
                        }
                    }
                    break;
                case 'MEMBERSHIP':
                    const refId = payment.referenceId;
                    const linkedUserVal = await User.findOne({id: refId}).select('profile');
                    if (linkedUserVal) {
                        const firstName = linkedUserVal.profile.get('firstName');
                        const lastName = linkedUserVal.profile.get('lastName');
                        name = firstName;
                        if (lastName) {
                            name = firstName + ' ' + lastName;
                        }
                    }
                    break;
            }
            const result = {
                id: payment.id,
                amount: payment.amount,
                type: payment.type,
                head: payment.head,
                userName: name??null,
                title: payment.title,
                paymentDate: payment.paymentDate,
                description: payment.description,
                createdBy: payment.createdBy,
                createdDate: payment.createdDate
            };

            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("PaymentNotRetrieved", exception.message));
    }
}