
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
            returnItems.push("GUEST_USER");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("LOGGED_IN_IN_APP");
            returnItems.push("CMS_ADMIN");
            returnItems.push("SUPER_ADMIN");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("CMS_MANAGE_ORGANIZATION");
        } else if (uiRole.toLowerCase() === 'admin') {
            returnItems.push("GUEST_USER");
            returnItems.push("LOGGED_IN_USER");
            returnItems.push("LOGGED_IN_IN_APP");
            returnItems.push("CMS_ADMIN");
            returnItems.push("SUPER_ADMIN");
            returnItems.push("FILE_PERMISSIONS");
            returnItems.push("CMS_MANAGE_ORGANIZATION");
            returnItems.push("ACADEMICS_MANAGE");
            returnItems.push("STUDENT_MANAGE");
            returnItems.push("CLASS_MANAGE");
            returnItems.push("SUBJECT_MANAGE");
            returnItems.push("ADMIN_DIARY");
            returnItems.push("ORGANIZATION_CONFIG_MANAGE");
            returnItems.push("CMS_CATEGORY_MANAGEMENT");
            returnItems.push("CMS_HOUSE_MANAGEMENT");
            returnItems.push("CMS_ROLE_MANAGEMENT");
            returnItems.push("CMS_CAMPAIGN_MANAGEMENT");
            returnItems.push("CMS_EMPLOYEE_MANAGEMENT");
            returnItems.push("CMS_RELIGION_MANAGEMENT");
            returnItems.push("CMS_CASTE_MANAGEMENT");
            returnItems.push("CMS_FEE-WAIVER-CATEGORY_MANAGEMENT");
            returnItems.push("CMS_FEE-WAIVER_MANAGEMENT");
            returnItems.push("FEE_CATEGORY_MANAGE");
            returnItems.push("REPORT_MANAGE");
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