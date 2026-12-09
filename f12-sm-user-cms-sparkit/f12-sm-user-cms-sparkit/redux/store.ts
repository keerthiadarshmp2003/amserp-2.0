import { configureStore } from "@reduxjs/toolkit";
import staffListSlice from "./slice/staff/staffListSlice";
import staffViewSlice from "./slice/staff/staffViewSlice";
import schoolListSlice from "./slice/school/schoolListSlice";
import schoolViewSlice from "./slice/school/schoolViewSlice";
import roleListSlice from "./slice/role-management/roleListSlice";
import roleViewSlice from "./slice/role-management/roleViewSlice";
import moduleListSlice from "./slice/role-management/moduleListSlice";
import permissionListSlice from "./slice/role-management/permissionListSlice";



export const store = configureStore({
  reducer: {
    // data for list page 
    staffStoreList: staffListSlice,
    schoolStoreList: schoolListSlice,
    modulesStoreList: moduleListSlice,
    roleManagementStoreList: roleListSlice,
    permissionStoreList: permissionListSlice,

    // data for view page 
    staffStoreView: staffViewSlice,
    schoolStoreView: schoolViewSlice,
    roleStoreView: roleViewSlice,

    // utility

  },
});

export default store; 