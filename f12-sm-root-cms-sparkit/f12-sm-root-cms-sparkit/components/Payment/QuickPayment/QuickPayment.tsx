import { CreditScore, Print, TravelExplore } from "@mui/icons-material";
import { Box, Button, MenuItem, Tab, Tabs, TextField } from "@mui/material";
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { OnBoardingListProps } from "@/interface/onboarding/onboarding";
import { CustomTabs } from "../../Utilities/CustomTabs";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { resetView } from "@/redux/slice/student/studentViewSlice";
import moment from "moment";
import QuickPaymentList from "./QuickPaymentList";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { fetchQuickPaymentList } from "@/redux/slice/quickPayment/quickPaymentListSlice";
import { fetchSubCategoryView } from "@/redux/slice/subcategory/subcategoryViewSlice";
import QuickReport from "./QuickReport";
import { fetchQuickPaymentReportList } from "@/redux/slice/quickPayment/quickPaymentReportSlice";

const Menu = [
  { name: "Quick Payment", icon: CreditScore, icon2: null },
  { name: "Report", icon: Print, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function QuickPayment({ orgId, session }: OnBoardingListProps) {
  const dispatch = useDispatch<any>();
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const feeType = useSelector((state: any) => state.subcategoryStoreView.data);
  const reportStatus = useSelector(
    (state: any) => state.quickPaymentReportStoreList.status
  );
  const [tabs, setTabs] = useState(0);
  const [academicId, setAcademicId] = useState("");
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [feeTypeId, setFeeTypeId] = useState("");

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
    setAcademicId("");
    setClassId("");
    setDivisionId("");
    setCategoryId("");
    setSubCategoryId("");
    setFeeTypeId("");
  };

  const getClassList = () => {
    dispatch(fetchClassList({ session, orgId, academicId }));
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getCategoryList = () => {
    dispatch(
      fetchCategoryList({
        session,
        orgId,
      })
    );
  };

  const getSubCategoryList = () => {
    dispatch(fetchSubCategoryList({ session, orgId, categoryId }));
  };

  const getFeeTypeList = () => {
    dispatch(fetchSubCategoryView({ session, id: subCategoryId }));
  };

  const getQuickPaymentReport = () => {
    dispatch(
      fetchQuickPaymentReportList({
        session,
        orgId,
        classId,
        divisionId,
        subCategoryId,
        feeTypeId,
      })
    );
  };

  const getQuickPaymentList = () => {
    dispatch(
      fetchQuickPaymentList({
        session,
        orgId,
        classId,
        divisionId,
        subCategoryId,
        feeTypeId,
      })
    );
  };

  const handleApplyFilter = () => {
    if (tabs === 0) {
      getQuickPaymentList();
    } else {
      getQuickPaymentReport();
    }
  };

  useEffect(() => {
    if (tabs === 0) {
      getQuickPaymentList();
    } else {
      getQuickPaymentReport();
    }
  }, [tabs]);

  useEffect(() => {
    getClassList();
  }, [academicId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    if (divisionId) {
      getCategoryList();
    }
  }, [divisionId]);

  useEffect(() => {
    if (categoryId) {
      getSubCategoryList();
    }
  }, [categoryId]);

  useEffect(() => {
    if (subCategoryId) {
      getFeeTypeList();
    }
  }, [subCategoryId]);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Quick Payment"
        Icon={CreditScore}
        buttonTitle="Add"
        searchTitle=""
      />

      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={tabs}
            onChange={handleChange}
            TabIndicatorProps={{
              sx: {
                backgroundColor: "#0d9c82",
              },
            }}
            variant="scrollable"
            scrollButtons
            aria-label="visible arrows tabs example"
          >
            {Menu?.map((row: any, index: number) => {
              const Icon = row.icon;
              return (
                <Tab
                  key={index}
                  sx={{
                    textTransform: "none",
                    color: tabs === index ? "#0d9c82" : "black",
                    "&.Mui-selected": {
                      color: "#0d9c82",
                    },
                    paddingBottom: "0px",
                  }}
                  label={
                    <CustomTabLabel
                      icon2={Icon ? <Icon /> : null}
                      label={row?.name}
                    />
                  }
                  {...a11yProps(index)}
                />
              );
            })}
          </Tabs>
        </Box>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full  ">
              <h3 className="text-[#109b82] font-bold text-[30px] pl-2 pb-3">
                {tabs === 0 ? "Quick Payment" : "Report"}
              </h3>
              <div className="h-full w-full flex items-center justify-center ">
                <TextField
                  name="class"
                  variant="outlined"
                  select
                  label="Class"
                  value={classId ?? ""}
                  onChange={(e: any) => setClassId(e.target.value)}
                  fullWidth
                  className="common-promotion-input !mx-1"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Class</em>
                  </MenuItem>
                  {classes?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.id}>
                      {row?.className}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  name="division"
                  variant="outlined"
                  select
                  label="Division"
                  value={divisionId ?? ""}
                  disabled={!classId}
                  onChange={(e: any) => setDivisionId(e.target.value)}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Division</em>
                  </MenuItem>
                  {batch?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.id}>
                      {row?.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  name="category"
                  variant="outlined"
                  select
                  label="Category"
                  value={categoryId ?? ""}
                  disabled={!divisionId}
                  onChange={(e: any) => setCategoryId(e.target.value)}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Category</em>
                  </MenuItem>
                  {category?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.id}>
                      {row?.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  name="subCategory"
                  variant="outlined"
                  select
                  label="Sub Category"
                  value={subCategoryId ?? ""}
                  disabled={!categoryId}
                  onChange={(e: any) => setSubCategoryId(e.target.value)}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Sub Category</em>
                  </MenuItem>
                  {subcategory?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.id}>
                      {row?.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  name="feeType"
                  variant="outlined"
                  select
                  label="Fee Type"
                  value={feeTypeId ?? ""}
                  disabled={!subCategoryId}
                  onChange={(e: any) => setFeeTypeId(e.target.value)}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Fee Type</em>
                  </MenuItem>
                  {feeType?.dates?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.i}>
                      {feeType?.feeType} (
                      {moment(row?.sd).format("DD-MM-YYYY") ?? "--"} -{" "}
                      {moment(row?.dd).format("DD-MM-YYYY") ?? "--"})
                    </MenuItem>
                  ))}
                </TextField>
                <Button
                  sx={{
                    textTransform: "none",
                  }}
                  onClick={handleApplyFilter}
                  color="primary"
                  className="!ml-[15px] bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3  shadow-sm"
                >
                  {reportStatus === "loading" ? (
                    <div role="status">
                      <svg
                        aria-hidden="true"
                        className="w-5 h-5 text-gray-200 animate-spin dark:text-gray-600 fill-white"
                        viewBox="0 0 100 101"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                          fill="currentColor"
                        />
                        <path
                          d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                          fill="currentFill"
                        />
                      </svg>
                      <span className="sr-only">Loading...</span>
                    </div>
                  ) : (
                    <TravelExplore className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110  " />
                  )}{" "}
                </Button>
              </div>
            </div>
          </div>
        </div>
        <CustomTabs value={tabs} isView={true} index={0}>
          <QuickPaymentList
            feeTypeId={feeTypeId}
            subCategoryId={subCategoryId}
            orgId={orgId}
            session={session}
            classId={classId}
            getQuickPaymentList={getQuickPaymentList}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <QuickReport />
        </CustomTabs>
      </Box>
    </>
  );
}
