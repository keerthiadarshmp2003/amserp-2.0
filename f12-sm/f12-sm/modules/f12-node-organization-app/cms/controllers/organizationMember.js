const {createErrorResp, RESPONSE_CODES, createSuccessResponse} = require('../../../f12-node-user-app/utils/response-util');
const {Logger} = require('../../../f12-node-user-app/utils/logger');
const { getUuid } = require('../../../f12-node-user-app/utils/database-util');
const { getOrgMemberRole, addMemberToAssociation } = require("../../library/organization");
const User = require("../../../f12-node-user-app/models/User");
const {getFileUrl} = require("../../../f12-node-user-app/utils/image-upload-service");
const {formatPhoneNumber} = require("../../../f12-node-user-app/utils/token-util");
const {sendMessage, sendGroupMessage} = require("../../../f12-node-user-app/utils/notification-util");
const Organization = require("../../models/Organization");

const logger = new Logger(process.env.LOG_LEVEL);

exports.addDirectMember = async (req, res) => {
    try {

        const organizationId = req.params.id;
        const result = await addMemberToAssociation(organizationId, req.body.phoneNumber, req.body.firstName, req.user.id);
        const organization = await Organization.findOne({ id: organizationId }).select('id name');

        const user = await User.findOne({ id: req.user.id }).select('id profile');
        const firstName = user.profile.get('firstName');

        const phone = await formatPhoneNumber(req.body.phoneNumber);
        let orgName = process.env.ORG_NAME;
        const isOrgSpecific = process.env.IS_ORG_SPECIFIC;
        if (isOrgSpecific) {
            orgName = organization.name;
        }
        const playStore = process.env.PLAY_STORE;
        const appStore = process.env.APP_STORE;
        const message = `Hi ${firstName??''},%0aYou have been added as an umpire to the association - `+ orgName +
            '⬇️Download *'+orgName+'* app !!%0a' +
            'Google Play store: '+playStore+'%0a%0a'+
            'Apple store: '+appStore+'%0a%0a';
        let whatsAppPhone = await formatPhoneNumber(req.body.phoneNumber);
        whatsAppPhone = whatsAppPhone.slice(1);
        await sendMessage(whatsAppPhone, message);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse(result));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewUmpire", exception.message));
    }
}
