import RemoteBackButton from "@/components/RemoteService/RemoteBackButton";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import { OnBoardingFileProps } from "@/interface/onboarding/onboarding";
import { StudentImportData } from "@/interface/student/student";
import ImportStudent from "@/network/api/authenticated/onboarding/ImportStudent";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";
import { fetchOnBoardingStudentList } from "@/redux/slice/onboarding/onboardingStudentListSlice";
import {
  AddTask,
  Autorenew,
  CalendarMonth,
  CheckCircle,
  CompareArrows,
  EditOutlined,
  Error,
  Home,
  PauseCircle,
  Person,
  Publish,
  Save,
  Title,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Checkbox,
  Grid,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  styled,
} from "@mui/material";
import moment from "moment";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Tooltip, { TooltipProps, tooltipClasses } from "@mui/material/Tooltip";
import { fetchOnboardingView } from "@/redux/slice/onboarding/onboardingViewSlice";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import capitalizeFirstLetter from "@/components/Utilities/CapitalizeFirstLetter";

const Menu = [
  { name: "Pending", icon: PauseCircle, icon2: null },
  { name: "Imported", icon: CheckCircle, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#fff",
    color: "rgba(0, 0, 0, 0)",
    maxWidth: 220,
    fontSize: theme.typography.pxToRem(12),
    border: "2px solid #dadde9",
  },
}));

const OnboardingList = ({
  checkAll,
  handleCheckAll,
  status,
  studentData,
  fileId,
  handleStudentDetails,
  handleSingleCheck,
  getOnBoardingStudentList,
  student,
  isCompleted,
}: any) => {
  return (
    <div className="mt-4">
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Adm. No.</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Class</TableCell>
              <TableCell>Guardian</TableCell>
              <TableCell>Phone Number</TableCell>
              <TableCell align={"center"}>Action</TableCell>
              {!isCompleted && (
                <TableCell align={"center"}>
                  <Checkbox
                    name="status"
                    color="success"
                    className="common-input"
                    checked={checkAll}
                    size="small"
                    onChange={handleCheckAll}
                    sx={{
                      color: "#fff",
                      "&.Mui-checked": {
                        color: "#fff",
                      },
                    }}
                  />
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && studentData.length > 0 ? (
              studentData.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.regNo ?? "--"}</TableCell>
                  <TableCell>{row.firstName ?? "--"}</TableCell>
                  <TableCell>
                    {row.class ?? "--"} / {row.division ?? "--"}
                  </TableCell>
                  <TableCell>{row.guardianName ?? "--"}</TableCell>
                  <TableCell>{row.parentPhoneNumber ?? "--"}</TableCell>
                  <TableCell align={"center"}>
                    <Tooltip arrow title="Edit Student">
                      <Link
                        href={`/onboarding/student/${fileId}`}
                        onClick={() => handleStudentDetails(row)}
                      >
                        <EditOutlined className={`tw-edit-button`} />
                      </Link>
                    </Tooltip>
                    {row?.isError && (
                      <HtmlTooltip
                        arrow
                        title={
                          <div className="bg-white p-5 m-0">
                            {row?.error &&
                              row?.error?.map((item: any) => (
                                <>
                                  <p className="text-red-500 ">◼️ {item}</p>
                                </>
                              ))}
                          </div>
                        }
                      >
                        <Error className="!text-red-500" />
                      </HtmlTooltip>
                    )}
                  </TableCell>
                  {!isCompleted && (
                    <TableCell align={"center"}>
                      <Checkbox
                        name="status"
                        color="success"
                        className="common-input"
                        checked={row?.isImported === true ? true : false}
                        size="small"
                        onChange={() => handleSingleCheck(row?.regNo)}
                      />
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getOnBoardingStudentList}
                count={8}
                status={status}
                data={student}
              />
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default function OnBoardingStudentList({
  orgId,
  fileId,
  session,
}: OnBoardingFileProps) {
  const toastId: any = useRef(null);
  const toastRefId: any = useRef(null);
  const intervalRef: any = useRef(null);
  const dispatch = useDispatch<any>();
  const student = useSelector(
    (state: any) => state.onBoardingStudentStoreSlice.data
  );
  const status = useSelector(
    (state: any) => state.onBoardingStudentStoreSlice.status
  );
  const [studentOverride, setStudentOverride] = useState<{
    source: any;
    rows: any[];
  } | null>(null);
  const studentData =
    studentOverride !== null && studentOverride.source === student
      ? studentOverride.rows
      : student;
  const checkAll =
    studentData.length > 0 &&
    studentData.every((row: any) => row.isImported);
  const [isClick, setIsClick] = useState(true);
  const [tabs, setTabs] = useState(0);
  const [isTriggered, setIsTriggered] = useState(false);
  const filteredData =
    studentData && studentData?.filter((row: any) => row.isImported === true);
  const isData = isClick && filteredData && filteredData?.length > 0;
  const onBoardingDetails = useSelector(
    (state: any) => state.onboardingView.data
  );
  const onBoardingStatus = useSelector(
    (state: any) => state.onboardingView.status
  );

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
  };

  const handleCheckAll = () => {
    setStudentOverride({
      source: student,
      rows: student.map((row: any) => ({ ...row, isImported: !checkAll })),
    });
  };

  const handleSingleCheck = (regNo: number) => {
    setStudentOverride({
      source: student,
      rows: studentData.map((row: any) =>
        row.regNo === regNo ? { ...row, isImported: !row.isImported } : row
      ),
    });
  };

  const getOnBoardingStudentList = () => {
    dispatch(
      fetchOnBoardingStudentList({
        session,
        orgId,
        fileId,
        isImported: tabs === 0 ? false : true,
      })
    );
  };

  const getOnboardingDetails = () => {
    dispatch(fetchOnboardingView({ session, id: fileId }));
  };

  const handleStudentDetails = (data: StudentImportData) => {
    dispatch(assignStudentData(data));
  };

  const handleFormApi = async () => {
    setIsClick(false);
    setIsTriggered(true);

    const mappedFilteredData = filteredData
      ?.map((row: any) => row.id)
      .join(",");

    if (filteredData) {
      try {
        const api = new ImportStudent();
        api.input(orgId, fileId, mappedFilteredData);
        const res = await api.fetch(session);

        if (res.success) {
          getOnBoardingStudentList();
          getOnboardingDetails();
          setIsClick(true);
        } else {
          toast.error(res.meta.message || "Something went wrong!");
          setIsClick(true);
        }
      } catch (error: any) {
        toast.update(toastId.current, {
          render: error.message || "Something went wrong!",
          type: "error",
          isLoading: false,
        });
        setIsClick(true);
      }
    }
  };

  useEffect(() => {
    getOnBoardingStudentList();
  }, [tabs]);

  useEffect(() => {
    getOnboardingDetails();
  }, []);

  useEffect(() => {
    if (!isTriggered) return;

    if (!toastRefId.current) {
      toastRefId.current = toast("Importing... 0%", {
        type: "warning",
        isLoading: true,
        autoClose: false,
        closeButton: true,
        style: {
          backgroundColor: "#fff3cd",
          color: "#856404",
          border: "1px solid #ffeeba",
        },
      });
    }

    const percentage = Math.round(
      (onBoardingDetails?.importedCount / onBoardingDetails?.totalCount) * 100
    );

    toast.update(toastRefId.current, {
      render: `Importing... ${percentage}%`,
      type: "warning",
      isLoading: true,
      style: {
        backgroundColor: "#fff3cd",
        color: "#856404",
        border: "1px solid #ffeeba",
      },
    });

    if (!intervalRef.current) {
      intervalRef.current = setInterval(() => {
        getOnboardingDetails();
        getOnBoardingStudentList();
      }, 10000);
    }

    if (onBoardingDetails?.importedCount === onBoardingDetails?.totalCount) {
      toast.update(toastRefId.current, {
        render: "Successfully Imported",
        type: "success",
        style: {
          backgroundColor: "#fff",
          color: "green",
          border: "1px solid green",
        },
        isLoading: false,
        autoClose: 3000,
        closeButton: true,
      });
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      toastRefId.current = null;
      const doneTimer = setTimeout(() => setIsTriggered(false), 0);
      return () => {
        clearTimeout(doneTimer);
      };
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [
    isTriggered,
    onBoardingDetails?.importedCount,
    onBoardingDetails?.totalCount,
    onBoardingDetails?.status,
    getOnboardingDetails,
  ]);

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton
        url={"/onboarding?tab=1"}
        title="Student Onboarding"
        // handleEdit={openClass}
      />
      <Grid container spacing={1} className="rounded-[10px]">
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <Title className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Title</p>
            <p className="tw-view-text">{onBoardingDetails?.title ?? "--"}</p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <CompareArrows className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Refernce</p>
            <p className="tw-view-text">
              {onBoardingDetails?.refernce ?? "--"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <CalendarMonth className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Create Date</p>
            <p className="tw-view-text">
              {moment(onBoardingDetails?.createDate).format("DD-MM-YYYY") ??
                "--"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <Person className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Create By</p>
            <p className="tw-view-text">
              {onBoardingDetails?.createdBy ?? "--"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <Person className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Total Count</p>
            <p className="tw-view-text">
              {onBoardingDetails?.totalCount ?? "--"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <Person className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Imported Count</p>
            <p className="tw-view-text">
              {onBoardingDetails?.importedCount ?? "--"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={3} md={3} item className="tw-grid">
          <AddTask className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Status</p>
            <p
              style={{
                color:
                  onBoardingDetails?.status === "Completed"
                    ? "green"
                    : "#f09e00",
              }}
              className="tw-view-text"
            >
              {capitalizeFirstLetter(onBoardingDetails?.status) === "Completed"
                ? "Completed"
                : capitalizeFirstLetter(onBoardingDetails?.status) ===
                  "Importing"
                ? "Importing"
                : "Not Imported"}
            </p>
          </div>
        </Grid>
        <Grid xs={12} sm={12} md={12} item className="tw-grid !flex-col">
          <div className="flex h-[30px] justify-between items-center w-full mb-2">
            <p className="text-gray-500">Student List</p>
            {tabs === 0 && (
              <Button
                onClick={() => {
                  isData && handleFormApi();
                }}
                sx={{
                  textTransform: "none",
                }}
                className={`!px-5 !text-white ${
                  isData
                    ? "!cursor-pointer !bg-[#039c7f] "
                    : " !cursor-not-allowed !bg-gray-500"
                }`}
              >
                Import
                <Publish className={` ml-2 `} />
              </Button>
            )}
          </div>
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
              <CustomTabs value={tabs} isView={true} index={0}>
                <OnboardingList
                  checkAll={checkAll}
                  handleCheckAll={handleCheckAll}
                  status={status}
                  studentData={studentData}
                  fileId={fileId}
                  handleStudentDetails={handleStudentDetails}
                  handleSingleCheck={handleSingleCheck}
                  getOnBoardingStudentList={getOnBoardingStudentList}
                  student={student}
                />
              </CustomTabs>
              <CustomTabs value={tabs} isView={true} index={1}>
                <OnboardingList
                  checkAll={checkAll}
                  handleCheckAll={handleCheckAll}
                  status={status}
                  studentData={studentData}
                  fileId={fileId}
                  handleStudentDetails={handleStudentDetails}
                  handleSingleCheck={handleSingleCheck}
                  getOnBoardingStudentList={getOnBoardingStudentList}
                  student={student}
                  isCompleted={true}
                />
              </CustomTabs>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </div>
  );
}
