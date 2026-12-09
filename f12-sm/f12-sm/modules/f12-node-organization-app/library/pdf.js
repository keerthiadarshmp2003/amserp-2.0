const {RESPONSE_CODES, createErrorResp} = require(".././../f12-node-user-app/utils/response-util");
const {getUuid} = require(".././../f12-node-user-app/utils/database-util");
const {Logger} = require('.././../f12-node-user-app/utils/logger');
const fs = require("fs");
const pdf = require("pdf-creator-node");
const logger = new Logger(process.env.LOG_LEVEL);

async function getPdfData(req, htmlPage, itemVal, outputPage, orgData) {

    try {

        var html = fs.readFileSync(htmlPage, "utf8");
        var options = {
            format: "A3",
            orientation: "portrait",
            border: "10mm",
            header: {
                height: "20mm"
            },
            footer: {
                height: "28mm",
                contents: {
                    first: '1',
                    2: 'Second page', // Any page number is working. 1-based index
                    default: '<span style="color: #444;">{{page}}</span>/<span>{{pages}}</span>', // fallback value
                    last: 'Last Page'
                }
            }
        };
        const year = new Date().getFullYear();
        const month = ("0" + (new Date().getMonth() + 1)).slice(-2)
        const day = ("0" + new Date().getDate()).slice(-2);
        const currentDay = year+'-'+month+'-'+day;
        var document = {
            html: html,
            data: {
                item: itemVal,
                today: currentDay,
                orgName: orgData.name,
                description: orgData.description,
                img: orgData.img
            },
            path: outputPage,
            type: "",
        };

        pdf.create(document, options)
            .then((res) => {
                console.log(res);

            })
            .catch((error) => {
                console.error(error);
            });

    } catch (exception) {
        return null;
    }
}

module.exports.getPdfData = getPdfData;
