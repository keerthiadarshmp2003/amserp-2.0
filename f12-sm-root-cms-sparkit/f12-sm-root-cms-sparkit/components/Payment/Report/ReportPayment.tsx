import {
  Apartment,
  Boy,
  DisplaySettings,
  Download,
  EditNote,
  MeetingRoom,
  Print,
  RoomPreferences,
  Summarize,
  TravelExplore,
} from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Tab,
  Tabs,
  TextField,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { exportJsonToExcel } from "@/lib/excelExport";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { OnBoardingListProps } from "@/interface/onboarding/onboarding";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { resetView } from "@/redux/slice/student/studentViewSlice";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import IndividualStudentReport from "./IndividualStudentReport";
import { fetchIndividualReport } from "@/redux/slice/feeReport/individualReport";
import DivisionWiseFeeReport from "./DivisionFeeReportList";
import { fetchDivisionWiseFeeReport } from "@/redux/slice/feeReport/divisionWiseReport";
import { fetchClassWiseFeeReport } from "@/redux/slice/feeReport/classWiseReport";
import FeeAllocationReport from "./FeeAllocation/FeeAllocationReport";
import { fetchSchoolsWiseFeeReport } from "@/redux/slice/feeReport/schoolWiseDueReport";
import FeeWaiverReport from "./FeeWaiver/FeeWaiverReport";
import RemoteModal from "@/components/RemoteService/RemoteModal";

const Menu = [
  { name: "School", icon: Apartment, icon2: null },
  { name: "Class", icon: MeetingRoom, icon2: null },
  { name: "Division", icon: RoomPreferences, icon2: null },
  { name: "Individual Student", icon: Boy, icon2: null },
  { name: "Fee Allocation", icon: DisplaySettings, icon2: null },
  { name: "Fee Waiver", icon: EditNote, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function ReportPayment({ orgId, session }: OnBoardingListProps) {
  const dispatch = useDispatch<any>();
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const students = useSelector((state: any) => state.studentStoreList.data);

  const classWiseReport = useSelector(
    (state: any) => state.classReportStoreList.data
  );

  const classWiseReportStatus = useSelector(
    (state: any) => state.classReportStoreList.status
  );
  const divisionWiseReportStatus = useSelector(
    (state: any) => state.divisionReportStoreList.status
  );
  const individualWiseReportStatus = useSelector(
    (state: any) => state.individualStudentReport.status
  );
  const schoolWiseDueReportStatus = useSelector(
    (state: any) => state.schoolWiseDueReportStoreList.status
  );

  const [tabs, setTabs] = useState(0);
  const [academicId, setAcademicId] = useState("");
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [studentId, setStudentId] = useState<any>([]);
  const [reportTypeId, setReportTypeId] = useState("");

  const [warningModalState, setWarningModalState] = useState<any>({
    isOpen: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const openWarningModel = (handleSubmit: () => void) => {
    setWarningModalState({
      isOpen: true,
      titleDelete: "Warning Message",
      body: "The data is too large exceeds the limit. So it will be downloaded in multiple files.",
      btnTxt: "Export",
      cancelTxt: "Cancel",
      handleSubmit: handleSubmit,
    });
  };

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
    setAcademicId("");
    setClassId("");
    setDivisionId("");
  };

  const handleApplyFilter = () => {};

  const getClassList = () => {
    dispatch(
      fetchClassList({ session, orgId, academicId: session?.academicId ?? "" })
    );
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

  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId,
        divisionId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getIndividualReport = () => {
    dispatch(fetchIndividualReport({ session, studentId: studentId?.id }));
  };

  const getDivisionWiseFeeReport = () => {
    dispatch(fetchDivisionWiseFeeReport({ session, classId, divisionId }));
  };

  const getClassWiseFeeReport = async () => {
    // setIsBtnLoading(true);
    const result = await dispatch(
      fetchClassWiseFeeReport({
        session,
        classId,
        type: reportTypeId === "dueReport" ? "due" : "",
      })
    );
    exportToExcel(result.payload.data);
    // setIsBtnLoading(false);
  };

  const exportToExcel = (classData: any) => {
    void exportJsonToExcel(classData, "fee-class-report.xlsx");
  };

  const exportSchoolDueToExcel = (report: any) => {
    void exportJsonToExcel(report, "school-fee-due-report.xlsx");
  };

  const getSchoolWiseDueReport = async () => {
    const res = await dispatch(fetchSchoolsWiseFeeReport({ session }));
    const data = res.payload.data;
    if (data && data.length > 0) {
      exportSchoolDueToExcel(res.payload.data);
    }
  };

  useEffect(() => {
    dispatch(resetView());
  }, []);

  useEffect(() => {
    getClassList();
  }, [academicId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    if (divisionId && tabs === 3) {
      getStudentList();
    }
  }, [divisionId, search]);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Report"
        Icon={Summarize}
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
        {tabs === 4 ? (
          <FeeAllocationReport
            academicId={academicId}
            session={session}
            orgId={orgId}
          />
        ) : tabs === 5 ? (
          <FeeWaiverReport session={session} orgId={orgId} />
        ) : (
          <div className="p-5 bg-white">
            <div className="flex justify-normal items-center">
              <div className="border-[1px] p-4 overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full  ">
                {tabs === 0 ? (
                  <div className="h-full w-full flex items-center justify-center flex-col p-3 py-5 ">
                    <img
                      src="../images/due.png"
                      alt="img"
                      className="object-contain w-[200px] h-[200px]"
                    />
                    <p className="text-[13px] text-center pt-2 text-gray-700 mb-4">
                      Download the excel file with the due report for all the
                      students to date
                    </p>
                    <Button
                      sx={{
                        textTransform: "none",
                      }}
                      onClick={
                        schoolWiseDueReportStatus === "loading"
                          ? () => {}
                          : () =>
                              openWarningModel(() => {
                                setWarningModalState({
                                  ...warningModalState,
                                  isOpen: false,
                                });
                                getSchoolWiseDueReport();
                              })
                      }
                      color="primary"
                      className="w-[200px] justify-center bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3  shadow-sm"
                    >
                      {schoolWiseDueReportStatus === "loading" ? (
                        <CircularProgress
                          size={20}
                          style={{ color: "white" }}
                        />
                      ) : (
                        <>
                          <Download className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
                          Excel
                        </>
                      )}
                    </Button>
                  </div>
                ) : tabs === 1 ? (
                  <>
                    <div className="flex justify-center items-center">
                      <div className="w-[40%] flex flex-col justify-center items-center">
                        <img
                          src="../images/fee.png"
                          alt="img"
                          className="object-contain w-[200px] h-[200px] mb-4"
                        />
                        <p className="text-[13px] text-center pt-2 text-gray-700 mb-4">
                          Download the excel file with the due report for all
                          the students to date
                        </p>
                      </div>

                      <div className="w-[60%] px-10">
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
                          name="reportType"
                          variant="outlined"
                          select
                          label="Report Type"
                          value={reportTypeId ?? ""}
                          disabled={!classId}
                          onChange={(e: any) => setReportTypeId(e.target.value)}
                          fullWidth
                          className="common-promotion-input !mx-1 mr-2 !mt-4"
                          size="small"
                        >
                          <MenuItem value="">
                            <em className="text-gray-400">
                              Select Report Type
                            </em>
                          </MenuItem>
                          <MenuItem value="paidReport">Paid Report</MenuItem>
                          {tabs === 1 && (
                            <MenuItem value="dueReport">Due Report</MenuItem>
                          )}
                        </TextField>
                        <Button
                          sx={{
                            textTransform: "none",
                          }}
                          onClick={
                            classWiseReportStatus == "loading"
                              ? () => {}
                              : () => {
                                  openWarningModel(() => {
                                    setWarningModalState({
                                      ...warningModalState,
                                      isOpen: false,
                                    });
                                    getClassWiseFeeReport();
                                  });
                                }
                          }
                          color="primary"
                          className="!ml-[5px] !w-full !mt-4 bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 !px-6  shadow-sm"
                        >
                          {individualWiseReportStatus == "loading" ||
                          divisionWiseReportStatus == "loading" ||
                          classWiseReportStatus == "loading" ? (
                            <CircularProgress
                              size={20}
                              style={{ color: "white" }}
                            />
                          ) : (
                            <>
                              {tabs === 1 ? (
                                <>
                                  {" "}
                                  <Download className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                                  Excel{" "}
                                </>
                              ) : (
                                <>
                                  {" "}
                                  <TravelExplore className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                                  Find
                                </>
                              )}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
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
                      {tabs !== 1 && (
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
                      )}
                      {tabs === 3 && (
                        <Autocomplete
                          fullWidth
                          className="mr-2"
                          options={students || []}
                          getOptionLabel={(option) => option.name || ""}
                          onChange={(_event, newValue) => {
                            setStudentId(newValue);
                          }}
                          value={studentId || null}
                          onInputChange={(_event, value) => {
                            dispatch(searchforlist(value));
                          }}
                          filterOptions={(options, { inputValue }) =>
                            options.filter((option) =>
                              option.name
                                .toLowerCase()
                                .includes(inputValue.toLowerCase())
                            )
                          }
                          disabled={!divisionId}
                          renderOption={(props, option) => (
                            <li {...props}>
                              <div>
                                <strong>{option.name}</strong>
                                <br />
                                <span>Adm. No: {option.admission}</span>
                              </div>
                            </li>
                          )}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              name="student"
                              variant="outlined"
                              label="Student"
                              fullWidth
                              className="common-promotion-input !mx-1 mr-2"
                              size="small"
                            />
                          )}
                        />
                      )}
                      <TextField
                        name="reportType"
                        variant="outlined"
                        select
                        label="Report Type"
                        value={reportTypeId ?? ""}
                        disabled={!classId}
                        onChange={(e: any) => setReportTypeId(e.target.value)}
                        fullWidth
                        className="common-promotion-input !mx-1 mr-2 "
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Report Type</em>
                        </MenuItem>
                        <MenuItem value="paidReport">Paid Report</MenuItem>
                        {tabs === 1 && (
                          <MenuItem value="dueReport">Due Report</MenuItem>
                        )}
                      </TextField>
                      <Button
                        sx={{
                          textTransform: "none",
                        }}
                        onClick={
                          individualWiseReportStatus == "loading" ||
                          divisionWiseReportStatus == "loading" ||
                          classWiseReportStatus == "loading"
                            ? () => {}
                            : () => {
                                if (tabs === 0) {
                                  //  exportToExcel();
                                } else if (tabs === 1) {
                                  openWarningModel(() => {
                                    setWarningModalState({
                                      ...warningModalState,
                                      isOpen: false,
                                    });
                                    getClassWiseFeeReport();
                                  });
                                } else if (tabs === 2) {
                                  getDivisionWiseFeeReport();
                                } else if (tabs === 3) {
                                  getIndividualReport();
                                } else {
                                  handleApplyFilter();
                                }
                              }
                          //  tabs !== 1 ? handleApplyFilter() : exportToExcel()
                        }
                        color="primary"
                        className="!ml-[5px] !w-[250px] bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 !px-6  shadow-sm"
                      >
                        {individualWiseReportStatus == "loading" ||
                        divisionWiseReportStatus == "loading" ||
                        classWiseReportStatus == "loading" ? (
                          <CircularProgress
                            size={20}
                            style={{ color: "white" }}
                          />
                        ) : (
                          <>
                            {tabs === 1 ? (
                              <>
                                {" "}
                                <Download className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                                Excel{" "}
                              </>
                            ) : (
                              <>
                                {" "}
                                <TravelExplore className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                                Find
                              </>
                            )}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <CustomTabs value={tabs} isView={true} index={2}>
          <DivisionWiseFeeReport
            orgId={orgId}
            session={session}
            studentId={studentId?.id ?? ""}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={3}>
          <IndividualStudentReport
            orgId={orgId}
            session={session}
            studentId={studentId?.id ?? ""}
          />
        </CustomTabs>
      </Box>

      <RemoteModal
        open={warningModalState.isOpen}
        modalTitle={warningModalState.titleDelete}
        modalBody={warningModalState.body}
        width={"xs"}
        okText={warningModalState.btnTxt}
        closeText={warningModalState.cancelTxt}
        handleClose={() =>
          setWarningModalState({ ...warningModalState, isOpen: false })
        }
        handleOK={warningModalState.handleSubmit}
      />
    </>
  );
}
