const fs = require('fs');
const path = require('path');
const envLocalPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
    require('dotenv').config({ path: envLocalPath });
} else {
    require('dotenv/config');
}
if (!process.env.TZ) {
    process.env.TZ = 'Asia/Kolkata';
}
global.baseDir = __dirname;

const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const app = express();
const helmet = require('helmet');
const mongoose = require('mongoose');

const fileUpload = require(`./routes/file-upload`);
const sparkSm = require(`./routes/spark-sm`);
const academics = require(`./routes/academics`);
const classes = require(`./routes/class`);
const student = require(`./routes/student`);
const subject = require(`./routes/subject`);
const diary = require(`./routes/diary`);
const payment = require(`./routes/payment`);
const report = require(`./routes/report`);
const feeWaiver = require(`./routes/fee-waiver`);
const school = require(`./routes/school`);
const { createErrorResp, RESPONSE_CODES } = require('./modules/f12-node-user-app/utils/response-util');
const nodeCron = require('node-cron');
const { getFeeDueByDate } = require('./cms/library/base');

// Add all middlewares to the project. Include middlewares for routes
app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(bodyParser.json());
app.use(express.static('docs'));
if (process.env.IS_LOCAL_ENVIRONMENT === 'true') {
    const uploadsDir = process.env.VERCEL === '1'
        ? path.join('/tmp', 'uploads')
        : path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
    app.use('/uploads', express.static(uploadsDir));
}

async function ensureDbConnected() {
    if (mongoose.connection.readyState === 1) {
        if (!global.__demoSeedDone && process.env.AUTO_SEED_DEMO === 'true') {
            global.__demoSeedDone = true;
            const { seedDemoData } = require('./seed-demo');
            await seedDemoData(mongoose.connection.db);
        }
        return mongoose.connection;
    }
    if (!global.__mongooseConnectPromise) {
        global.__mongooseConnectPromise = mongoose
            .connect(process.env.DB_CONNECTION, {
                serverSelectionTimeoutMS: 10000,
            })
            .then(async (conn) => {
                console.log('Successfully connected to MongoDB');
                if (!global.__demoSeedDone && process.env.AUTO_SEED_DEMO === 'true') {
                    global.__demoSeedDone = true;
                    const { seedDemoData } = require('./seed-demo');
                    await seedDemoData(mongoose.connection.db);
                }
                return conn;
            })
            .catch((err) => {
                global.__mongooseConnectPromise = null;
                console.error('Connection error', err);
                throw err;
            });
    }
    return global.__mongooseConnectPromise;
}

app.get('/health', async (req, res) => {
    let dbError = null;
    try {
        await ensureDbConnected();
    } catch (err) {
        dbError = err.message;
    }
    res.status(200).json({
        status: 'ok',
        service: 'f12-sm-backend',
        dbState: mongoose.connection.readyState,
        ...(dbError ? { dbError } : {}),
        localEnv: process.env.IS_LOCAL_ENVIRONMENT === 'true',
        timestamp: new Date().toISOString()
    });
});

app.use(async (req, res, next) => {
    try {
        await ensureDbConnected();
        next();
    } catch (err) {
        res.status(503).json(createErrorResp('DatabaseUnavailable', 'Database connection failed: ' + err.message));
    }
});

const notification = require(`./routes/notification`);
app.use('/notification', notification, (req, res) => {});

app.use('/file', fileUpload, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - file"))
});

//APP
app.use('/spark-sm', sparkSm, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});

app.use('/diary', diary, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource"))
});


//CMS
app.use('/academics', academics, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - academics"))
});

app.use('/class', classes, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - class"))
});

app.use('/student', student, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - student"))
});

app.use('/subject', subject, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - subject"))
});

app.use('/payment', payment, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - payment"))
});

app.use('/report', report, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - report"))
});

app.use('/fee-waiver', feeWaiver, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - fee-waiver"))
});

app.use('/school', school, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - school"))
});

// Load user module
const userModule = require(`./modules/f12-node-user-app/route`);
app.use('/user', userModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - User"));
});

// Load organization module
const orgModule = require(`./modules/f12-node-organization-app/route`);
app.use('/organization', orgModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - School"));
});


// Load campaign module
const campaignModule = require(`./modules/f12-node-campaign-app/route`);
app.use('/campaign', campaignModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - Campaign"));
});


/*// Load advert/post module
const postModule = require(`./modules/f12-node-post-app/route`);
app.use('/post', postModule, (req, res) => {
    res.status(RESPONSE_CODES.UNAUTHOURIZED).json(createErrorResp("Unauthourized", "You are not authorized to access this resource - Post"));
});*/

if (process.env.VERCEL !== '1' && require.main === module) {
    ensureDbConnected().catch(() => {});
    const port = process.env.PORT || 3010;
    app.listen(port);
}

module.exports = app;
//Send daily once
/*nodeCron.schedule('0 0 * * *', async () => {
    console.log(`running cron job - ${new Date().toISOString()}`);
    const response = await getFeeDueByDate();
    console.log(`Response from Fee Due cron job is: ${JSON.stringify(response, 2, null)}`);
});*/
