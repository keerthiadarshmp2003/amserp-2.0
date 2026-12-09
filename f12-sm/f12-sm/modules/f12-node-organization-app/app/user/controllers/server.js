
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../../../f12-node-user-app/utils/response-util');
const { Logger } = require('../../../../f12-node-user-app/utils/logger');
const { getUuid } = require('../../../../f12-node-user-app/utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);
const bodyParser = require('body-parser');
const pub = process.env.STRIPE_PUBLISHABLE_KEY || "";
const endpointSecret = process.env.STRIPE_SECRET_KEY || "";
const stripe = endpointSecret ? require('stripe')(endpointSecret) : null;
const express = require('express');
const app = express();

exports.webhook = async (req, res) => {
    try {

        let event = req.body;
        const sig = req.headers['stripe-signature'];

        try {
            event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
            logger.debug(event);
        } catch (err) {
            res.status(400).send(`Webhook Error: ${err.message}`);
            return;
        }
        logger.debug(event);
        return false;
        switch (event.type) {
            case 'payment_intent.succeeded':
                const paymentIntentSucceeded = event.data.object;
                logger.debug(paymentIntentSucceeded);
                // Then define and call a function to handle the event payment_intent.succeeded
                break;
            default:
                console.log(`Unhandled event type ${event.type}`);
        }
        if (!email) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("FailedSendCoupons", "Please add email"));
        }
        if (!coupons) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("FailedSendCoupons", "No coupons found"));
        }

        let couponCodeArr = [];
        //get user details
        const userData = await User.findOne({ id : req.user.id }).select('id name phoneNumber email profile');
        for (let i = 0; i < coupons; i++) {
            const couponCode = makeid(6);
            const couponReq = new Coupon({
                id: getUuid(),
                email: email,
                coupon: couponCode,
                createdDate: new Date(),
                lastUpdatedDate: new Date(),
                createdBy: req.user.id
            });
            await couponReq.save();
            const bodyText = `Hello ${userData.profile.get('firstName')}, <br/>Your Coupon code is : `+ couponCode;
            const subject = 'Coupon';
            //await sendEmails(email, subject, bodyText, res);
            couponCodeArr.push(
                couponCode
            );
        }
        const bodyText = `Hello ${userData.profile.get('firstName')}, <br/>Your Coupon code is : `+ couponCodeArr;
        const subject = 'Coupon';
        await sendEmails(email, subject, bodyText, res);

        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            message: "Coupons sent successfully!!"
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToPurchaseJournal", exception.message));
    }
}

function makeid(length) {
    let result = [];
    const characters = '123456789ABCDEFGHIJKLMMNOPQRSTUVWXYZ';
    const charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result.push(characters.charAt(Math.floor(Math.random() *
            charactersLength)));
    }
    return result.join('');
}