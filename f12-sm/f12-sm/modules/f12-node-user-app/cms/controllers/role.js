
const { createErrorResp, RESPONSE_CODES, createSuccessResponse } = require('../../utils/response-util');
const { Logger } = require('../../utils/logger');
const Role = require('../../models/Role');
const Organization = require('../../../f12-node-organization-app/models/Organization');
const { getUuid } = require('../../utils/database-util');
const logger = new Logger(process.env.LOG_LEVEL);
const { removeFromCacheFile, addToCacheFile } = require('../../utils/cache');
const { getPermissionData, getPermissionRoutesByPermission } = require('../../utils/permission');
const fs = require("fs");

exports.addNew = async (req, res) => {
    try {

        const existItem = await Role.countDocuments({
            $or: [
                { name: req.body.n },
                { reference: req.body.r.toUpperCase().replace(/\s+/g, '_') }
            ],
            deletedDate: null
        });
        if (existItem) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("RoleUnique", "Role name and reference must be unique. Please enter a different role."));
        }
        const itemReq = new Role({
            id: getUuid(),
            orgId: req.user?.orgId || req.body?.oi,
            name: req.body.n,
            reference: req.body.r.toUpperCase(),
            isActive: req.body.ia,
            deletedDate: null,
            createdBy: req.user.id,
            createdDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000))
        });
        const savedItem = await itemReq.save();
        return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
            m: "Role has been created successfully",
            i: savedItem.id
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddNewRole", exception.message));
    }
}

exports.getList = async (req, res) => {
    try {

        let limit = 0, skip = 0, searchString = '', query = { deletedDate : null };

        if (req.query.l && parseInt(req.query.l) > 0) {
            limit = parseInt(req.query.l);
        }
        if (req.query.pn && parseInt(req.query.pn) > 0) {
            skip = parseInt(req.query.pn) * limit;
        }
        if (req.query.s) {
            searchString = req.query.s.trim();
            query.name = new RegExp(searchString, 'i');
        }

        const fields = 'id name reference createdDate';
        logger.debug(`Trying to fetch data for query: ${JSON.stringify(query, null, 4)}`)
        const order = { createdDate: -1 };
        const list = await Role.find(query).select(fields).sort(order).limit(limit).skip(skip).exec();
        const totalItems = await Role.countDocuments(query).exec();
        let result = [];
        for (let i = 0; i < list.length; i++) {
            result.push({
                i: list[i].id,
                n: list[i].name,
                r: list[i].reference,
                cd: list[i].createdDate
            })
        }
        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(result, {
            totalItems: totalItems
        }));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.edit = async (req, res) => {
    try {

        const currentItem = await Role.findOne({ id: req.params.id, deletedDate: null }).select('id isActive').exec();
        if (!currentItem) {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("RoleNotRetrieved", "Role could not be fetched"));
        }
        const existItem = await Role.countDocuments({
            $or: [
                { name: req.body.n },
                { reference: req.body.r.toUpperCase() }
            ],
            deletedDate: null
        });
        if (existItem) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResp("RoleUnique", "Role name and reference must be unique. Please enter a different name."));
        }

        let dataToUpdate = {
            lastUpdatedDate: new Date(),
            lastUpdatedBy: req.user.id
        }
        if (req.body.n) {
            dataToUpdate['name'] = req.body.n;
        }
        if (req.body.ia !== currentItem.ia) {
            dataToUpdate['isActive'] = req.body.ia;
        }

        const item = await Role.findOneAndUpdate({ id: currentItem.id }, {$set: dataToUpdate}, {
            new: true,
            upsert: false,
            useFindAndModify: false
        }).exec();

        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("RoleNotRetrieved", "Role could not be fetched"));
        }
    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("RoleNotRetrieved", exception.message));
    }
}

exports.view = async (req, res) => {
    try {

        const fields = 'id name reference isActive';
        const item = await Role.findOne({ id: req.params.id, deletedDate: null }).select(fields);
        if (item) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                i: item.id,
                n: item.name,
                r: item.reference,
                cd: item.createdDate,
                ia: item.isActive
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Item could not be fetched"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.changeStatus = async (req, res) => {
    try {

        const dataToUpdate = {
            isActive: req.body.ia
        }
        const updatedItem = await Role.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate }, { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Role status updated successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Role does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.deleteItem = async (req, res) => {
    try {

        const dataToUpdate = {
            deletedDate: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)),
            deletedBy: req.user.id
        }
        const updatedItem = await Role.findOneAndUpdate({ id: req.params.id }, { $set: dataToUpdate },
            { new: true, upsert: false, useFindAndModify: false }).exec()
        if (updatedItem) {
            return res.status(RESPONSE_CODES.OK).json(createSuccessResponse({
                m: "Role deleted successfully"
            }));
        } else {
            return res.status(RESPONSE_CODES.OK).json(createErrorResp("ItemNotRetrieved", "Role does not exist"));
        }

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("ItemNotRetrieved", exception.message));
    }
}

exports.modules = async (req, res) => {
    try {


        const targetOrgId = req.user?.orgId || req.query?.id;
        let orgData = targetOrgId ? await Organization.findOne({ id: targetOrgId }).select('module').exec() : null;
        if (!orgData) {
            orgData = await Organization.findOne({ deletedDate: null }).select('module').exec();
        }
        const modules = orgData?.module ?? [];

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(modules));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.permissionList = async (req, res) => {
    try {

        const roleId = req.params.id;
        const roleData = await Role.findOne({ id: roleId }).select('permission');
        let permission = roleData.permission ?? [];
        const module = req.query.m;

        let moduleVal = module.toLowerCase();
        const file = await getPermissionData(moduleVal);

        let fileArr = [];
        if (file) {
            // Convert file to fileArr with is set to false by default
            for (let i = 0; i < file.length; i++) {
                fileArr.push({
                    l: file[i].label,
                    r: file[i].reference,
                    is: false
                });
            }
        }

// Extract the relevant permissions based on the dynamic module
        const existData = permission.map(item => item[module]).flat();

// Ensure existData is an array of references (strings)
        const permissionReferences = existData.flat();

// Update fileArr based on permission data
        if (fileArr.length && permissionReferences.length) {
            fileArr = fileArr.map(item => {
                // If the reference exists in the permissionReferences array, set is to true
                if (permissionReferences.includes(item.r)) {
                    item.is = true;
                }
                return item;
            });
        }

        return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(fileArr));

    } catch (exception) {
        logger.error(exception);
        res.status(RESPONSE_CODES.INTERNAL_ERROR).json(createErrorResp("FailedToRetrieve", exception.message));
    }
}

exports.savePermission = async (req, res) => {
    try {
        const { i: roleId, p: permission, m: module } = req.body;
        const fullPath = global.baseDir;

        // Fetch role permissions
        const roleData = await Role.findOne({ id: roleId }).select('permission');
        if (!roleData) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json(createErrorResponse({
                m: "Role not found"
            }));
        }

        const existPermission = roleData.permission;
        const moduleVal = module.toLowerCase();
        const path = require('path');
        const cacheLoc = process.env.CACHE_LOC;
        const permissionPath = path.join(fullPath, `${cacheLoc}/permissions/${roleId}-permission.json`);

        // Remove from cache JSON file
        const removeResponse = await removeFromCacheFile(module, existPermission, roleId, fullPath);

        if (removeResponse) {

            try {
                // Update role permissions in the database
                const moduleIndex = existPermission.findIndex(obj => obj[module]);
                if (moduleIndex !== -1) {
                    existPermission[moduleIndex][module] = permission.split(',');
                } else {
                    existPermission.push({[module]: permission.split(',')});
                }

                await Role.findOneAndUpdate(
                    {id: roleId},
                    {$set: {permission: existPermission}},
                    {new: true, upsert: false, useFindAndModify: false}
                ).exec();

                // Add permission routes to the cache file
                const permissionValues = permission.split(',');
                const permissionRoutes = await getPermissionRoutesByPermission(moduleVal, permissionValues);
                await addToCacheFile(permissionPath, permissionRoutes, removeResponse.permissionPathVal);
                const permissionPathVal = JSON.parse(fs.readFileSync(permissionPath, "utf8"));
                return res.status(RESPONSE_CODES.CREATED).json(createSuccessResponse({
                    m: "Permission has been created successfully",
                    perm: permissionPathVal
                }));
            } catch (error) {
                console.error("Error updating permissions:", error);
                return res.status(RESPONSE_CODES.SERVER_ERROR).json(createErrorResponse({
                    m: "Failed to create permission"
                }));
            }
        }
    } catch (exception) {
        logger.error(exception);
        return res.status(RESPONSE_CODES.INVALID_REQUEST).json(createErrorResp("FailedToAddPermission", exception.message));
    }
};
