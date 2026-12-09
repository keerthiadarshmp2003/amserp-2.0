import { ChecklistRtl, HowToReg, PlaylistAdd, Rule } from "@mui/icons-material";
import { useEffect, useRef, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import { StudentListProps } from "@/interface/student/student";
import { resetView } from "@/redux/slice/student/studentViewSlice";
import AttendanceStudentList from "./AttendanceStudentList";
import {
  Box,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  selectClasses,
} from "@mui/material";
import { CustomTabs } from "../Utilities/CustomTabs";
import { fetchAttendanceList } from "@/redux/slice/attendance/attendanceListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import ViewAttendance from "./AttendanceCommonList";
import AbsenceStudentList from "./AbsenceStudentList";
import { fetchAbsenceList } from "@/redux/slice/attendance/attendanceAbsenceListSlice";
import { fetchCommonAttendanceList } from "@/redux/slice/attendance/attendanceCommonListSlice";
import moment from "moment";

const Menu = [
  { name: "Register", icon: HowToReg, icon2: null },
  { name: "Report", icon: PlaylistAdd, icon2: null },
  { name: "Absentees", icon: Rule, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const Months = [
  { label: "January", value: 1 },
  { label: "February", value: 2 },
  { label: "March", value: 3 },
  { label: "April", value: 4 },
  { label: "May", value: 5 },
  { label: "June", value: 6 },
  { label: "July", value: 7 },
  { label: "August", value: 8 },
  { label: "September", value: 9 },
  { label: "October", value: 10 },
  { label: "November", value: 11 },
  { label: "December", value: 12 },
];

export default function AttendanceList({ orgId, session }: StudentListProps) {
  const hasCalledFunction = useRef<boolean>(false);
  const dispatch = useDispatch<any>();
  const currentDate = new Date();
  const formattedCurrentDate = moment(currentDate).format("YYYY-MM-DD");
  const classes = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const [tabs, setTabs] = useState(0);
  const [isFilter, setIsFilter] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const classId = selectedClassId || classes?.[0]?.id || "";
  const divisionId = selectedDivisionId || batch?.[0]?.id || "";
  const [date, setDate] = useState(formattedCurrentDate);
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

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

  function getMonthDetails(year: any, month: any) {
    const endDate = new Date(year, month, 1);
    const referDate = new Date(year, month, 0);
    const modifiedMonth = month > 9 ? month : `0${month}`;
    const datesArray = [];

    for (
      let date = new Date(endDate);
      date <= referDate;
      date.setDate(date.getDate() + 1)
    ) {
      datesArray.push(new Date(date).toISOString().split("T")[0]);
    }

    return {
      startDate: `${year}-${modifiedMonth}-01`,
      endDate: endDate.toISOString().split("T")[0],
      referDate: referDate.toISOString().split("T")[0],
      datesArray: datesArray,
    };
  }

  const handleMonthChange = (event: any) => {
    setSelectedMonth(Number(event.target.value));
  };

  const { startDate, endDate } = getMonthDetails(currentYear, selectedMonth);

  const getAttendanceList = () => {
    dispatch(fetchAttendanceList({ session, classId, divisionId, date }));
  };

  const getAttendanceViewList = () => {
    dispatch(
      fetchCommonAttendanceList({
        session,
        classId,
        divisionId,
        fromDate: startDate,
        toDate: endDate,
      })
    );
  };
  const getAbsenceList = () => {
    dispatch(
      fetchAbsenceList({
        session,
        classId,
        divisionId,
        date,
      })
    );
  };

  const handleApi = () => {
    if (tabs === 0) {
      getAttendanceList();
    } else if (tabs === 1) {
      getAttendanceViewList();
    } else {
      getAbsenceList();
    }
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    handleApi();
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({
        session,
        orgId,
        academicId: session?.academicId,
        isWithout: true,
      })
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

  const getMenuData = (data: any, id: string | number, key: string) => {
    return (
      data &&
      data.filter((row: any) =>
        row.id ? row.id === id : row.value === id
      )[0]?.[key]
    );
  };

  useEffect(() => {
    getClassList();
  }, []);

  useEffect(() => {
    if (classId && divisionId && !hasCalledFunction.current) {
      handleApi();
      hasCalledFunction.current = true;
    }
  }, [classId, divisionId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  return (
    <>
      <RemoteMiniHeader
        handleButton={() => {
          dispatch(resetView());
        }}
        // handleRefresh={handleApi}
        Icon={ChecklistRtl}
        isButton={false}
        title="Attendance"
        buttonTitle="Add"
        searchTitle=""
        filter={isFilter}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            {tabs === 0 || tabs === 2 ? (
              <TextField
                name="startDate"
                variant="outlined"
                type="date"
                label="Date *"
                value={date}
                onChange={(e: any) => setDate(e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
                fullWidth
                className="common-input tw-filter-input"
                size="small"
              />
            ) : (
              <TextField
                name="month"
                variant="outlined"
                select
                label="Month"
                value={selectedMonth ?? ""}
                onChange={handleMonthChange}
                fullWidth
                className="common-input tw-filter-input"
                size="small"
              >
                <MenuItem value="">
                  <em className="text-gray-400">Select Month</em>
                </MenuItem>
                {Months?.map((row: any, index: number) => (
                  <MenuItem key={index} value={row?.value}>
                    {row?.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
            <TextField
              name="class"
              variant="outlined"
              select
              label="Class"
              value={classId ?? ""}
              onChange={(e: any) => setSelectedClassId(e.target.value)}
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
              onChange={(e: any) => setSelectedDivisionId(e.target.value)}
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
          </>
        }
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
        <CustomTabs value={tabs} isView={true} index={0}>
          <AttendanceStudentList
            classId={classId}
            divisionId={divisionId}
            date={date}
            session={session}
            className={getMenuData(classes, classId, "className")}
            divisionName={getMenuData(batch, divisionId, "name")}
            handleApplyFilter={handleApplyFilter}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <ViewAttendance
            fromDate={startDate}
            toDate={endDate}
            classId={classId}
            divisionId={divisionId}
            session={session}
            className={getMenuData(classes, classId, "className")}
            divisionName={getMenuData(batch, divisionId, "name")}
            selectedMonth={getMenuData(Months, selectedMonth, "label")}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={2}>
          <AbsenceStudentList
            classId={classId}
            divisionId={divisionId}
            session={session}
            date={date}
            className={getMenuData(classes, classId, "className")}
            divisionName={getMenuData(batch, divisionId, "name")}
          />
        </CustomTabs>
      </Box>
    </>
  );
}
