import {
  AppRegistration,
  Apps,
  Bloodtype,
  Cake,
  DeleteSweep,
  ArrowDropDown,
  ChildCare,
  EscalatorWarning,
  Fingerprint,
  HowToReg,
  MeetingRoom,
  Person,
  Phone,
} from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  Grid,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  styled,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { OnBoardingListProps } from "@/interface/onboarding/onboarding";
import { CustomTabs } from "../../Utilities/CustomTabs";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import {
  fetchStudentView,
  resetView,
} from "@/redux/slice/student/studentViewSlice";
import CollectionFeeList from "./CollectionFeeList";
import { fetchFeeCollectionList } from "@/redux/slice/collection/feeCollectionListSlice";
import CollectionPaidList from "./CollectionPaidList";
import DeletedReceiptsList from "./DeletedReceiptsList";
import Tooltip, { TooltipProps, tooltipClasses } from "@mui/material/Tooltip";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { DeleteModal } from "@/interface/modal";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import { fetchFeePaidList } from "@/redux/slice/collection/feePaidListSlice";
const currentAcademicId = Cookies.get("academicId");

const Menu = [
  { name: "Fee Payment", icon: AppRegistration, icon2: null },
  { name: "Paid Details", icon: Apps, icon2: null },
  { name: "Deleted Receipts", icon: DeleteSweep, icon2: null },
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
    backgroundColor: "#f5f5f9",
    color: "rgba(0, 0, 0, 0.87)",
    maxWidth: 450,
    fontSize: theme.typography.pxToRem(12),
    border: "1px solid #dadde9",
    cursor: "pointer",
  },
}));

export default function CollectionBoard({
  orgId,
  session,
}: OnBoardingListProps) {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const academics = useSelector((state: any) => state.academicStoreList.data);
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const search = useSelector((state: any) => state.studentStoreList.search);
  const [tabs, setTabs] = useState(0);
  const [isFilter, setIsFilter] = useState(false);
  const [academicId, setAcademicId] = useState<any>(currentAcademicId);
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [studentId, setStudentId] = useState<any>({});
  const [studentAllId, setStudentAllId] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [changeAcademicModalState, setChangeAcademicModalState] =
    useState<DeleteModal>({
      isOpenDelete: false,
      titleDelete: "",
      body: "",
      btnTxt: "",
      cancelTxt: "",
      handleSubmit: () => {},
    });

  const handleChangeAcademic = (id: any) => {
    setChangeAcademicModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to change current academic year?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => {
        setAcademicId(id);
        setChangeAcademicModalState({
          ...changeAcademicModalState,
          isOpenDelete: false,
        });
      },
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
  };

  const getAcademicList = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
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

  const getStudentDetails = () => {
    dispatch(
      fetchStudentView({
        session,
        id:
          studentId && Object.keys(studentId).length > 0
            ? studentId.id
            : studentAllId?.id,
        type: "collection",
      })
    );
  };

  const getAllStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: "",
        divisionId: "",
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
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

  const getCollectionList = () => {
    dispatch(
      fetchFeeCollectionList({
        session,
        orgId,
        academicId: studentId && studentId?.length > 0 ? studentId?.id : "",
        classId,
        divisionId,
        studentId: studentId?.id,
        studentIds: studentAllId?.id,
      })
    );
  };

  const getCollectionPaidList = () => {
    dispatch(
      fetchFeePaidList({
        session,
        orgId,
        studentId: studentId?.id ? studentId?.id : studentAllId?.id,
      })
    );
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getStudentDetails();
    getCollectionList();
    getCollectionPaidList();
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  useEffect(() => {
    dispatch(resetView());
  }, []);

  useEffect(() => {
    if (!academicId) {
      getAllStudentList();
    }
  }, [search]);

  useEffect(() => {
    getAcademicList();
  }, []);

  useEffect(() => {
    if (academicId) {
      getClassList();
    }
  }, [academicId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    if (divisionId) {
      getStudentList();
    }
  }, [divisionId, search]);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Fee Collection"
        Icon={Apps}
        buttonTitle="Add"
        searchTitle=""
        filter={isFilter}
        FilterIcon={EscalatorWarning}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            <TextField
              name="academy"
              variant="outlined"
              select
              label="Academic"
              value={academicId ?? ""}
              defaultValue={currentAcademicId}
              onChange={(e: any) => {
                setStudentAllId([]);
                handleChangeAcademic(e.target.value);
              }}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Academic</em>
              </MenuItem>
              {academics?.map((row: any, index: number) => (
                <MenuItem key={index} value={row?.id}>
                  {row?.startYear} - {row?.endYear}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name="class"
              variant="outlined"
              select
              label="Class"
              value={classId ?? ""}
              disabled={!academicId}
              onChange={(e: any) => setClassId(e.target.value)}
              fullWidth
              className="common-input tw-filter-input"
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
              className="common-input tw-filter-input"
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
            <Autocomplete
              options={students || []}
              getOptionLabel={(option) => option.name || ""}
              onChange={(_event, newValue) => {
                setStudentAllId([]);
                setStudentId(newValue);
              }}
              value={studentId || null}
              onInputChange={(_event, value) => {
                dispatch(searchforlist(value));
              }}
              filterOptions={(options, { inputValue }) =>
                options.filter((option) =>
                  option.name.toLowerCase().includes(inputValue.toLowerCase())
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
                  className="common-input tw-filter-input"
                  size="small"
                />
              )}
            />
            <div className="flex w-full items-center justify-between">
              <div className="bg-gray-100 h-[1px] w-full"></div>
              <p className="mx-2">OR</p>
              <div className="bg-gray-100 h-[1px] w-full"></div>
            </div>
            <Autocomplete
              options={students || []}
              open={open}
              onOpen={() => {
                // setAcademicId("");
                setClassId("");
                setDivisionId("");
                setStudentId({});
                setOpen(true);
                getAllStudentList();
              }}
              onClose={() => {
                setOpen(false);
              }}
              getOptionLabel={(option) => option.name || ""}
              onChange={(_event, newValue) => {
                setStudentAllId(newValue);
              }}
              value={studentAllId || null}
              onInputChange={(_event, value) => {
                dispatch(searchforlist(value));
              }}
              filterOptions={(options, { inputValue }) =>
                options.filter((option) =>
                  option.name.toLowerCase().includes(inputValue.toLowerCase())
                )
              }
              renderOption={(props, option) => (
                <li {...props}>
                  <div>
                    <strong>{option.name}</strong>
                    <br />
                    <span>Adm. No: {option.admission}</span>
                    <br />
                    <span>Class: {option.class}</span>
                    <br />
                    <span>Division: {option.batch ?? "--"}</span>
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
                  className="common-input tw-filter-input !mt-3"
                  size="small"
                />
              )}
            />
          </>
        }
      />
      <div className="p-5 bg-white">
        {studentDetails && studentDetails?.id ? (
          <div className=" flex justify-between items-center ">
            <div className=" w-[310px] h-[200px] border-[1px] mr-5 overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  flex items-center justify-center flex-col p-3 px-2 ">
              <p className="text-[12px] text-center pt-2 text-gray-700 mb-4 w-[80%]">
                To select a different student, click the &apos;Change
                Student&apos; button before proceeding with the payment.
              </p>
              <Button
                sx={{
                  textTransform: "none",
                }}
                onClick={handleFilter}
                color="primary"
                className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3  shadow-sm"
              >
                <EscalatorWarning className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
                Change Student
              </Button>
            </div>
            <Grid container spacing={1} className="pl-2 pr-4 py-5">
              <Grid xs={12} sm={12} md={12} item className="tw-grid">
                <h2 className="text-xl text-left font-semibold flex items-center text-[#039c7f]">
                  <EscalatorWarning className="!text-[#039c7f] mr-2" /> Student
                  Details
                </h2>
              </Grid>
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <Fingerprint className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Unique Id</p>
                  <p className="tw-view-text">
                    {studentDetails?.uniqueId ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <HowToReg className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Register No.</p>
                  <p className="tw-view-text">
                    {studentDetails?.registerNo ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <Person className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Name</p>
                  <p className="tw-view-text">
                    {studentDetails?.firstName ?? "--"}{" "}
                    {studentDetails?.lastName ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <MeetingRoom className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Class</p>
                  <p className="tw-view-text">
                    {studentDetails?.courseName ?? "--"} /{" "}
                    {studentDetails?.batchName ?? "--"}
                  </p>
                </div>
              </Grid>{" "}
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <Person className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Guardian</p>
                  <p className="tw-view-text">
                    {studentDetails?.guardianName ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={2} md={2} item className="tw-grid">
                <Phone className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Phone</p>
                  <p className="tw-view-text">
                    {studentDetails?.guardianPhoneNumber ?? "--"}
                  </p>
                </div>
              </Grid>
              {studentDetails && studentDetails?.sibiling?.length > 0 && (
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="tw-grid border-[1px] border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px] max-h-[20vh] overflow-y-scroll"
                >
                  <ChildCare className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title !mb-2">Siblings</p>
                    <div className="flex flex-wrap">
                      {studentDetails?.sibiling?.length > 0 &&
                        studentDetails.sibiling
                          .map((row: any, index: number) => (
                            <HtmlTooltip
                              arrow
                              key={index}
                              title={
                                <div className="p-2">
                                  <p className="text-[12px]">{row?.n}</p>
                                  <p className="text-[10px] text-[#039c7f]">
                                    Admission number : {row?.an}
                                  </p>
                                  <p className="text-[10px] text-[#039c7f]">
                                    UniqueId : {row?.u}
                                  </p>
                                  <p className="text-[10px] text-[#039c7f]">
                                    Class : {row.c ?? "--"} / {row.d ?? "--"}
                                  </p>
                                </div>
                              }
                            >
                              <div className="flex items-center hover:bg-[#3784763b] bg-[#48ac9a3b] text-white rounded-full px-2 pt-1 mb-2 mr-1">
                                <p
                                  onClick={() =>
                                    router.push(`/student/${row.i}`)
                                  }
                                  className="flex tw-view-text cursor-pointer text-xs items-center"
                                >
                                  <EscalatorWarning className="tw-view-icon !w-[15px] !h-[15px]" />
                                  {row.n ?? "--"}
                                  <ArrowDropDown className="tw-view-icon" />
                                </p>
                              </div>
                            </HtmlTooltip>
                          ))
                          .reduce((acc: any, curr: any, index: any) => {
                            return index === 0 ? curr : [acc, " ", curr];
                          }, [])}
                    </div>
                  </div>
                </Grid>
              )}
            </Grid>
          </div>
        ) : (
          <div className="">
            <div className=" h-[200px] border-[1px] overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px] w-full flex items-center justify-center flex-col p-3 py-5 ">
              <p className="text-[12px] text-center pt-2 text-gray-700 mb-4">
                Please select the options to access student information and
                proceed with payment.
              </p>
              <Button
                sx={{
                  textTransform: "none",
                }}
                onClick={handleFilter}
                color="primary"
                className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3  shadow-sm"
              >
                <EscalatorWarning className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
                Select Student
              </Button>
            </div>
          </div>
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
        </Box>
        <CustomTabs value={tabs} isView={true} index={0}>
          <CollectionFeeList
            academicId={academicId}
            classId={classId}
            divisionId={divisionId}
            studentId={studentId?.id}
            studentIds={studentAllId?.id}
            orgId={orgId}
            session={session}
            settings={studentDetails?.settings ? studentDetails?.settings : []}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <CollectionPaidList
            studentId={
              studentId && studentId?.length > 0
                ? studentId?.id
                : studentAllId?.id
            }
            orgId={orgId}
            session={session}
            academicId={academicId}
            classId={classId}
            divisionId={divisionId}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={2}>
          <DeletedReceiptsList
            studentId={
              studentId && studentId?.length > 0
                ? studentId?.id
                : studentAllId?.id
            }
            orgId={orgId}
            session={session}
            academicId={academicId}
            classId={classId}
            divisionId={divisionId}
          />
        </CustomTabs>
      </Box>

      <RemoteModal
        open={changeAcademicModalState.isOpenDelete}
        modalTitle={changeAcademicModalState.titleDelete}
        modalBody={changeAcademicModalState.body}
        width={"xs"}
        okText={changeAcademicModalState.btnTxt}
        closeText={changeAcademicModalState.cancelTxt}
        handleClose={() =>
          setChangeAcademicModalState({
            ...changeAcademicModalState,
            isOpenDelete: false,
          })
        }
        handleOK={() => changeAcademicModalState.handleSubmit()}
      />
    </>
  );
}
