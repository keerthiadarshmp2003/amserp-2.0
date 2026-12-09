exports.createErrorResp = (errorType, errorDesc) => {
    return {
        success: false,
        meta: {
            error: errorType,
            message: errorDesc
        }
    }
}

exports.createSuccessResponse = (dataToSend, metaInfo) => {
    if (!metaInfo) {
        metaInfo = {};
    }
    return {
        success: true,
        data: dataToSend,
        meta: metaInfo
    }
}

exports.RESPONSE_CODES = {
    OK: 200,
    CREATED: 201,
    INVALID_REQUEST: 400,
    UNAUTHOURIZED: 401,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500
}
