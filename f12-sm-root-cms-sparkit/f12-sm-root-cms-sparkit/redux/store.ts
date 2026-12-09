import { configureStore } from "@reduxjs/toolkit";
import staffListSlice from "./slice/staff/staffListSlice";
import staffViewSlice from "./slice/staff/staffViewSlice";
import academicListSlice from "./slice/academic/academicListSlice";
import classListSlice from "./slice/class/classListSlice";
import classViewSlice from "./slice/class/classViewSlice";
import batchViewSlice from "./slice/batch/batchViewSlice";
import batchListSlice from "./slice/batch/batchListSlice";
import academicViewSlice from "./slice/academic/academicViewSlice";
import subjectListSlice from "./slice/subject/subjectListSlice";
import subjectViewSlice from "./slice/subject/subjectViewSlice";
import studentListSlice from "./slice/student/studentListSlice";
import studentViewSlice from "./slice/student/studentViewSlice";
import attendanceListSlice from "./slice/attendance/attendanceListSlice";
import attendanceAbsenceListSlice from "./slice/attendance/attendanceAbsenceListSlice";
import attendanceCommonListSlice from "./slice/attendance/attendanceCommonListSlice";
import noticeListSlice from "./slice/notice/noticeListSlice";
import noticeViewSlice from "./slice/notice/noticeViewSlice";
import albumListSlice from "./slice/album/albumListSlice";
import albumViewSlice from "./slice/album/albumViewSlice";
import studyMaterialListSlice from "./slice/studyMaterial/studyMaterialListSlice";
import studyMaterialViewSlice from "./slice/studyMaterial/studyMaterialViewSlice";
import homeWorkListSlice from "./slice/homeWork/homeWorkListSlice";
import homeWorkViewSlice from "./slice/homeWork/homeWorkViewSlice";
import classWorkListSlice from "./slice/classWork/classWorkListSlice";
import classWorkViewSlice from "./slice/classWork/classWorkViewSlice";
import homeWorkStudentListSlice from "./slice/homeWork/homeWorkStudentListSlice";
import classStudentWorkListSlice from "./slice/classWork/classStudentWorkListSlice";
import homeWorkStudentViewSlice from "./slice/homeWork/homeWorkStudentViewSlice";
import classStudentWorkViewSlice from "./slice/classWork/classStudentWorkViewSlice";
import dashboardViewSlice from "./slice/dashboard/dashboardViewSlice";
import dashboardTeacherViewSlice from "./slice/dashboard/dashboardTeacherViewSlice";
import libraryListSlice from "./slice/library/libraryListSlice";
import onboardingListSlice from "./slice/onboarding/onboardingListSlice";
import onboardingStudentListSlice from "./slice/onboarding/onboardingStudentListSlice";
import onboardingFileDetails from "./slice/onboarding/onboardingFileDetails";
import onboardingStudentDetails from "./slice/onboarding/onboardingStudentDetails";
import categoryListSlice from "./slice/category/categoryListSlice";
import categoryViewSlice from "./slice/category/categoryViewSlice";
import subcategoryListSlice from "./slice/subcategory/subcategoryListSlice";
import subcategoryViewSlice from "./slice/subcategory/subcategoryViewSlice";
import allocationListSlice from "./slice/allocation/allocationListSlice";
import allocationViewSlice from "./slice/allocation/allocationViewSlice";
import allocationFeeForListSlice from "./slice/allocation/allocationFeeForListSlice";
import feeCollectionListSlice from "./slice/collection/feeCollectionListSlice";
import feePaidListSlice from "./slice/collection/feePaidListSlice";
import feeReportSlice from "./slice/collection/feeReportSlice";
import feeReceiptSlice from "./slice/collection/feeReceiptSlice";
import quickPaymentListSlice from "./slice/quickPayment/quickPaymentListSlice";
import onboardingViewSlice from "./slice/onboarding/onboardingViewSlice";
import deleteReceiptsListSlice from "./slice/collection/deleteReceiptsListSlice";
import socialListSlice from "./slice/other/socialListSlice";
import individualReportSlice from "./slice/feeReport/individualReport";
import divisionWiseFeeReportSlice from "./slice/feeReport/divisionWiseReport";
import classWiseFeeReportSlice from "./slice/feeReport/classWiseReport";
import feeAllocationReportSlice from "./slice/feeReport/feeAllocationReport";
import schoolWiseDueFeeReportSlice from "./slice/feeReport/schoolWiseDueReport";
import onboardingExportViewSlice from "./slice/onboarding/onboardingExportViewSlice";
import apiChangeSlice from "./slice/other/utl/apiChangeSlice";
import quickPaymentReportSlice from "./slice/quickPayment/quickPaymentReportSlice";
import fineListSlice from "./slice/fine/fineListSlice";
import fineReportListSlice from "./slice/fine/fineReportListSlice";
import profileListSlice from "./slice/profile/profileListSlice";
import feewaiverListSlice from "./slice/feewaiver/feewaiverListSlice";
import employeeReportSlice from "./slice/report/employeeReport";
import receiptWiseReportSlice from "./slice/report/receiptWiseReport";
import classSliceReport from "./slice/report/classSliceReport";
import divisionSliceReport from "./slice/report/divisionSliceReport";
import feeWaiverSliceReport from "./slice/report/feeWaiverSliceReport";
import groupCategoryWiseReportSlice from "./slice/report/groupCategoryWiseReport";
import categoryWiseReportSlice from "./slice/report/categoryWiseReport";
import dateWiseReportSlice from "./slice/report/dateWiseDueSliceReport";
import cashSliceReport from "./slice/report/cashSliceReport";
import paymentModeWiseSliceReport from "./slice/report/paymentModeWiseSliceReport";
import dateWiseDueReportSlice from "./slice/report/dateWiseDueSliceReport";
import categoryWiseDueReportReportSlice from "./slice/report/categoryWiseDueSliceReport";
import subCategoryWiseDueReportSlice from "./slice/report/subCategoryWiseDueSliceReport";
import dateWiseSliceReport from "./slice/report/dateWiseSliceReport";
import schoolDueSliceReport from "./slice/report/schoolDueSliceReport";
import classDueSliceReport from "./slice/report/classDueSliceReport";
import schoolSliceReport from "./slice/report/schoolSliceReport";
import courseWisePaidReportSlice from "./slice/report/courseWisePaidReport";
import collectiveSliceReport from "./slice/report/collectiveSliceReport";
import roleListSlice from "./slice/role-management/roleListSlice";
import permissionListSlice from "./slice/role-management/permissionListSlice";
import roleViewSlice from "./slice/role-management/roleViewSlice";

export const store = configureStore({
  reducer: {
    // data for list page
    staffStoreList: staffListSlice,
    academicStoreList: academicListSlice,
    classStoreList: classListSlice,
    batchStoreList: batchListSlice,
    subjectStoreList: subjectListSlice,
    studentStoreList: studentListSlice,
    attendanceStoreList: attendanceListSlice,
    attendanceAbsenceStoreList: attendanceAbsenceListSlice,
    attendanceCommonStoreList: attendanceCommonListSlice,
    noticeStoreList: noticeListSlice,
    albumStoreList: albumListSlice,
    studyMaterialStoreList: studyMaterialListSlice,
    homeWorkStoreList: homeWorkListSlice,
    classWorkStoreList: classWorkListSlice,
    homeWorkStudentStoreList: homeWorkStudentListSlice,
    classWorkStudentStoreList: classStudentWorkListSlice,
    libraryStoreList: libraryListSlice,
    onBoardingStoreList: onboardingListSlice,
    onBoardingStudentStoreSlice: onboardingStudentListSlice,
    categoryStoreList: categoryListSlice,
    subcategoryStoreList: subcategoryListSlice,
    allocationStoreList: allocationListSlice,
    allocationFeeForStoreList: allocationFeeForListSlice,
    feeCollectionStoreList: feeCollectionListSlice,
    feePaidStoreList: feePaidListSlice,
    quickPaymentStoreList: quickPaymentListSlice,
    deleteReceiptsStoreList: deleteReceiptsListSlice,
    socialStoreList: socialListSlice,
    divisionReportStoreList: divisionWiseFeeReportSlice,
    classReportStoreList: classWiseFeeReportSlice,
    subCategoryWiseFeeAllocationReportStoreList: feeAllocationReportSlice,
    schoolWiseDueReportStoreList: schoolWiseDueFeeReportSlice,
    quickPaymentReportStoreList: quickPaymentReportSlice,
    fineStoreList: fineListSlice,
    fineReportStoreList: fineReportListSlice,
    settingStoreList: profileListSlice,
    feewaiverStoreList: feewaiverListSlice,
    employeeReportStoreList: employeeReportSlice,
    receiptWiseReportStoreList: receiptWiseReportSlice,
    classStoreReportList: classSliceReport,
    divisionStoreReportList: divisionSliceReport,
    feeWaiverStoreReportList: feeWaiverSliceReport,
    groupCategoryWiseReportStoreList: groupCategoryWiseReportSlice,
    categoryWiseReportStoreList: categoryWiseReportSlice,
    dateWiseReportStoreList: dateWiseReportSlice,
    cashStoreReportList: cashSliceReport,
    paymentModeWiseStoreReportList: paymentModeWiseSliceReport,
    dateWiseDueReportStoreList: dateWiseDueReportSlice,
    categoryWiseDueReportStoreList: categoryWiseDueReportReportSlice,
    subCategoryWiseDueReportStoreList: subCategoryWiseDueReportSlice,
    dateWiseStoreReportList: dateWiseSliceReport,
    schoolDueSliceReportStoreReportList: schoolDueSliceReport,
    classDueStoreReportList: classDueSliceReport,
    schoolStoreReportList: schoolSliceReport,
    courseWisePaidReportStoreList: courseWisePaidReportSlice,
    collectiveStoreReportList: collectiveSliceReport,

    roleManagementStoreList: roleListSlice,
    permissionStoreList: permissionListSlice,

    // data for view page
    staffStoreView: staffViewSlice,
    academicStoreView: academicViewSlice,
    classStoreView: classViewSlice,
    batchStoreView: batchViewSlice,
    subjectStoreView: subjectViewSlice,
    studentStoreView: studentViewSlice,
    noticeStoreView: noticeViewSlice,
    albumStoreView: albumViewSlice,
    studyMaterialStoreView: studyMaterialViewSlice,
    homeWorkStoreView: homeWorkViewSlice,
    classWorkStoreView: classWorkViewSlice,
    homeWorkStudentStoreView: homeWorkStudentViewSlice,
    classWorkStudentStoreView: classStudentWorkViewSlice,
    dashboardStoreView: dashboardViewSlice,
    dashboardTeacherStoreView: dashboardTeacherViewSlice,
    categoryStoreView: categoryViewSlice,
    subcategoryStoreView: subcategoryViewSlice,
    allocationStoreView: allocationViewSlice,
    feeReportStoreView: feeReportSlice,
    feeReceiptStoreView: feeReceiptSlice,
    onboardingView: onboardingViewSlice,
    individualStudentReport: individualReportSlice,
    onboardingExportStoreView: onboardingExportViewSlice,

    // other
    onBoardinFileDetailsStoreSlice: onboardingFileDetails,
    onBoardinStudentDetailsStoreSlice: onboardingStudentDetails,

    apiChangeSlice: apiChangeSlice,

    roleStoreView: roleViewSlice,

  },
});

export default store;
