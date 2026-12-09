
const {RESPONSE_CODES, createErrorResp} = require(".././../modules/f12-node-user-app/utils/response-util");
const {getUuid} = require(".././../modules/f12-node-user-app/utils/database-util");
const { Logger } = require('.././../modules/f12-node-user-app/utils/logger');
const { getJWTToken, generateToken, formatPhoneNumber } = require("../../modules/f12-node-user-app/utils/token-util");
const logger = new Logger(process.env.LOG_LEVEL);
const AWS = require("aws-sdk");
const Organization = require("../../modules/f12-node-organization-app/models/Organization");
const Academics = require("../../models/Academics");
const Student = require("../../models/Student");
const FeeCollection = require("../../models/FeeCollection");
const User = require("../../modules/f12-node-user-app/models/User");
const FeeWaiver = require("../../models/FeeWaiver");
const FeeCategory = require("../../models/FeeCategory");
const FeeDate = require("../../models/FeeDate");
const {createSuccessResponse} = require("../../modules/f12-node-user-app/utils/response-util");
const {createCampaign, notifyGuardian} = require("../queue/sendNotification");
const {sendNotification} = require("../../modules/f12-node-user-app/utils/notification-util");

async function getLatestAcademicYear(orgId) {

    try {

        return await Academics.findOne({ deletedDate : null, orgId : orgId, isActive : true }).select('_id id name startDate').sort({'createdDate' : -1});

    } catch (exception) {
        return null;
    }
}

async function getFeeDueByDate(req, res) {

    try {

        const fields = 'id subFeeCategoryId paymentDate receipt amount feeTerm studentId';
        const order = { createdDate: -1 };
        let query = {
            deletedDate: null,
         /*   'student.isActive' : true,
            'student.isWithdraw': false,
            'student.deletedDate' : null*/
        };

        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`);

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
                title: titleVal,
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

        console.log('Campaign saved and notifications sent successfully.');

    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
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

async function getTemplate(orgId, reference) {
    try {

        const key = 'templates';
        const item = await Organization.findOne({
            deletedDate: null,
            id: orgId,
            'config.key': key
        }).select('config');

        if (!item?.config) return null;

        // Find the config matching the key and the value with the reference name
        const matchedValue = item.config
            .find(cfg => cfg.key === key)?.value
            ?.find(val => val.name === reference);

        return matchedValue || null;
    } catch (exception) {
        console.error('Error in getTemplate:', exception); // Log error for debugging
        return null;
    }
}

async function mapWildcard(templateDescription, wildcardValues) {
    try {
        if (!templateDescription || !wildcardValues) {
            throw new Error('Invalid input: description or wildcard values are missing');
        }

        let mappedDescription = templateDescription;

        // Iterate over all keys in wildcardValues and replace placeholders in the description
        for (const [wildcard, value] of Object.entries(wildcardValues)) {
            const regex = new RegExp(`{{\\s*${wildcard}\\s*}}`, 'g'); // Match {{ wildcard }}
            mappedDescription = mappedDescription.replace(regex, value);
        }

        // Return the updated template data with the mapped description
        return {
            description: mappedDescription
        };
    } catch (exception) {
        console.error('Error in mapWildcard:', exception);
        return null;
    }
}

module.exports.getLatestAcademicYear = getLatestAcademicYear;
module.exports.getFeeDueByDate = getFeeDueByDate;
module.exports.getTemplate = getTemplate;
module.exports.mapWildcard = mapWildcard;
