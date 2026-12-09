const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const app = express();
const helmet = require('helmet');
const mongoose = require('mongoose');
require('dotenv/config');


// Add all middlewares to the project. Include middlewares for routes
app.use(cors());
app.use(helmet());
app.use(bodyParser.json());


const userModule = require('routes/index');
const profileModule = require('./routes/profile');
const actionsModule = require('./routes/actions');
const cmsModule = require('./routes/cms');
const { RESPONSE_CODES, createErrorResp } = require('../../modules/f12-node-user-app/utils/response-util');
app.use('/user/profile', profileModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});
app.use('/user/actions', actionsModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});
app.use('/user', userModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});
app.use('/cms/user', cmsModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});


mongoose.connect(process.env.DB_CONNECTION, { useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true }, () => {
    console.log("DB connected");
});

// Invoke Server
/*
const port = process.env.PORT || 3010;
app.listen(port);*/
