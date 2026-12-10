
async function getUserRolesBasedOnUiRoles(uiRoles) {
    let returnItems = [];
    for (let i = 0; i < uiRoles.length; i++) {
        const uiRole = uiRoles[i];
        if (!uiRole) {
            returnItems.push("GUEST_USER");
        } else if (uiRole.toLowerCase() === 'staff') {
            returnItems.push("GUEST_USER");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("LOGGED_IN_IN_APP");
            returnItems.push("CMS_ADMIN");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("USER_PERMISSIONS");
            returnItems.push("CMS_MANAGE_ORGANIZATION");
        } else if (uiRole.toLowerCase() === 'member') {
            returnItems.push("GUEST_USER");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("LOGGED_IN_IN_APP");
            returnItems.push("FILE_PERMISSIONS");
        } else if (uiRole.toLowerCase() === 'super_admin') {
            returnItems.push(
                "GUEST_USER",
                "LOGGED_IN_USER",
                "LOGGED_IN_IN_APP",
                "CMS_ADMIN",
                "SUPER_ADMIN",
                "FILE_PERMISSIONS",
                "CMS_MANAGE_ORGANIZATION",
                "ACADEMICS_MANAGE",
                "STUDENT_MANAGE",
                "CLASS_MANAGE",
                "SUBJECT_MANAGE",
                "ADMIN_DIARY",
                "ORGANIZATION_CONFIG_MANAGE",
                "CMS_CATEGORY_MANAGEMENT",
                "CMS_HOUSE_MANAGEMENT",
                "CMS_ROLE_MANAGEMENT",
                "CMS_CAMPAIGN_MANAGEMENT",
                "CMS_EMPLOYEE_MANAGEMENT",
                "CMS_RELIGION_MANAGEMENT",
                "CMS_CASTE_MANAGEMENT",
                "CMS_FEE-WAIVER-CATEGORY_MANAGEMENT",
                "CMS_FEE-WAIVER_MANAGEMENT",
                "FEE_CATEGORY_MANAGE",
                "REPORT_MANAGE"
            );
        } else if (uiRole.toLowerCase() === 'admin') {
            returnItems.push(
                "GUEST_USER",
                "LOGGED_IN_USER",
                "LOGGED_IN_IN_APP",
                "CMS_ADMIN",
                "FILE_PERMISSIONS",
                "CMS_MANAGE_ORGANIZATION",
                "ACADEMICS_MANAGE",
                "STUDENT_MANAGE",
                "CLASS_MANAGE",
                "SUBJECT_MANAGE",
                "ADMIN_DIARY",
                "ORGANIZATION_CONFIG_MANAGE",
                "CMS_CATEGORY_MANAGEMENT",
                "CMS_HOUSE_MANAGEMENT",
                "CMS_ROLE_MANAGEMENT",
                "CMS_CAMPAIGN_MANAGEMENT",
                "CMS_EMPLOYEE_MANAGEMENT",
                "CMS_RELIGION_MANAGEMENT",
                "CMS_CASTE_MANAGEMENT",
                "CMS_FEE-WAIVER-CATEGORY_MANAGEMENT",
                "CMS_FEE-WAIVER_MANAGEMENT",
                "FEE_CATEGORY_MANAGE",
                "REPORT_MANAGE"
            );
        } else if (uiRole.toLowerCase() === 'staff') {
            returnItems.push("CMS_MANAGE_ORGANIZATION");
            returnItems.push("CMS_ADMIN");
            returnItems.push("SUPER_ADMIN");
            returnItems.push("FILE_PERMISSIONS");
        } else if (uiRole.toLowerCase() === 'user') {
            returnItems.push("USER_PERMISSIONS");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("LOGGED_IN_USER");
        } else if (uiRole.toLowerCase() === 'teacher') {
            returnItems.push("USER_PERMISSIONS");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("TEACHER");
            returnItems.push("CLASS_MANAGE");
            returnItems.push("STUDENT_MANAGE");
        } else if (uiRole.toLowerCase() === 'parent') {
            returnItems.push("USER_PERMISSIONS");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("PARENT");
        } else {
            returnItems.push("GUEST_USER");
        }
    }
    return returnItems;
}
module.exports.getUserRolesBasedOnUiRoles = getUserRolesBasedOnUiRoles;