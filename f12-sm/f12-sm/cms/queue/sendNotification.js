
const {RESPONSE_CODES, createErrorResp} = require(".././../modules/f12-node-user-app/utils/response-util");
const { Logger } = require('.././../modules/f12-node-user-app/utils/logger');
const logger = new Logger(process.env.LOG_LEVEL);
const Campaign = require("../../modules/f12-node-campaign-app/models/Campaign");
const { sendMessage } = require('../../modules/f12-node-user-app/utils/notification-util');

const Queue = require('bull');
const {getUuid} = require("../../modules/f12-node-user-app/utils/database-util");
const hasRedis = Boolean(process.env.REDIS_ENDPOINT) && process.env.VERCEL !== '1';
const notifyQueue = hasRedis
    ? new Queue('notifyGuardians', {
        redis: {
            host: process.env.REDIS_ENDPOINT,
            port: Number(process.env.REDIS_PORT) || 6379,
            ...(process.env.REDIS_PASSWORD ? { password: process.env.REDIS_PASSWORD } : {}),
        }
    })
    : null;
if (notifyQueue) {
    notifyQueue.on('error', (error) => {
        console.error('notifyQueue Redis error:', error.message);
    });
}
const BATCH_SIZE = 2;

async function createCampaign(campaignArr)
{
    const campaignReq = new Campaign({
        id: getUuid(),
        orgId: campaignArr['orgId'],
        name: campaignArr['name']??'',
        topic: campaignArr['topic']??'',
        type: 'sms',
        content: campaignArr['content']??'',
        scheduledDate: campaignArr['scheduledDate']??'',
        time: campaignArr['time']??'',
        description: campaignArr['description']??'',
        totalCount: campaignArr['totalCount']??'',
        item: campaignArr['item']??[],
        createdBy: campaignArr['createdBy']??''
    });

    return await campaignReq.save();
}
async function notifyGuardian(id, idArr, orgId, existItem, userId) {
    if (!notifyQueue) {
        console.warn('notifyQueue unavailable (no Redis configured in serverless mode)');
        return null;
    }
    try {
        for (let i = 0; i < idArr.length; i += BATCH_SIZE) {
            const batch = idArr.slice(i, i + BATCH_SIZE);

            // Add the batch to the queue
            const job = await notifyQueue.add({ id, batch, existItem, orgId, userId });
            console.log(`Job added: ${job.id}`);
        }
    } catch (exception) {
        console.error("Error adding job to queue:", exception);
        return null;
    }
}

// Background job processor
if (notifyQueue) {
notifyQueue.process(async (job) => {
    job.progress(42); // Update progress

    const { id, batch, existItem, orgId, userId } = job.data;
    let errorVal = [];
    let batchIdArr = [];

    //update send notification status to Sending if no data sent - process starting time
    const campaignData = await Campaign.findOne({ id : id, deletedDate : null }).select('content topic name sentCount');
    if (campaignData.sentCount !== 0) {
        await Campaign.findOneAndUpdate(
            { id },
            { $set: { status : 'Sending' } },
            { new: true, useFindAndModify: false }
        );
    }

    for (const id of batch) {
        try {
            const data = existItem.find(item => item.id === id);
            if (!data) continue;

            const guardianPhone = data.guardianPhone;
            const guardianName = data.guardianName;
            const content = data.body??campaignData.content;
            const whatsAppPhone = guardianPhone.slice(1);
            await sendMessage(whatsAppPhone, content);

            updateCampaignItem(data, existItem);
            batchIdArr.push(data.id);

        } catch (error) {
            errorVal.push({ id, error: error.message });
        }
    }

    if (errorVal.length) throw new Error('Some items failed to send notification');
    return { id, existItem, batchIdArr }; // Return necessary data on completion
});

// Event listener to run on job completion
notifyQueue.on('completed', async (job, result) => {
    try {
        const { id, existItem, batchIdArr } = result;

        const existData = await Campaign.findOne({ id }).select('item totalCount').exec();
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
        const sentCountVal = existDataItem.filter(student => student.isSent).length;
        let dataToUpdate = {
            item: existDataItem, sentCount: sentCountVal
        }
        const totalCount = existData?.totalCount??0;
        if (sentCountVal === totalCount) {
            dataToUpdate['status'] = 'Completed'
        }
        await Campaign.findOneAndUpdate(
            { id },
            { $set:dataToUpdate },
            { new: true, useFindAndModify: false }
        );

        console.log(`Notification job ${job.id} completed successfully.`);
    } catch (error) {
        console.error(`Error updating send notification on completion: ${error.message}`);
    }
});
}

const updateCampaignItem = (student, existItem, isSent = true) => {
    const index = existItem.findIndex(j => j.id === student.id);
    if (index >= 0) {
        existItem.splice(index, 1);
    }
    student.isSent = isSent??false;
    student.sentTime = new Date();
    existItem.push(student);
};

module.exports.createCampaign = createCampaign;
module.exports.notifyGuardian = notifyGuardian;
