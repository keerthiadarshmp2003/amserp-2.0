const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const { createErrorResp } = require('../modules/f12-node-user-app/utils/response-util');

/**
 * Create a dev token for other endpoints to use
 */
router.post('/', async (req, res) => {
    try {
        if (!req.body.username) {
            console.error("No username found in request body");
            res.status(400).json(createErrorResp("InvalidRequestBody", "Invalid request body!"));
            return;
        }
        
        const loggedInTime = new Date().toISOString();
        const token = jwt.sign({ user: { username: req.body.username, loggedInTime: loggedInTime } }, process.env.TOKEN_SECRET);
        res.status(201).json({
            success: true,
            data: {
                token: token,
                time: loggedInTime
            },
            meta: {}
        });
    } catch (exception) {
        console.error(exception);
        res.status(500).json(createErrorResp("TokenNotCreated", exception.message));
    }
});

module.exports = router;