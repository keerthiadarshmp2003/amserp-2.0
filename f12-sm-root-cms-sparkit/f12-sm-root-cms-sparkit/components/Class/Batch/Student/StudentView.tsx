import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Box, Button, Grid, Tab, Tabs } from "@mui/material";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";
import {
  AccessTime,
  AutoStories,
  Cake,
  Face,
  Fingerprint,
  House,
  LocalPhone,
  Person,
} from "@mui/icons-material";
import { useState } from "react";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import ClassWorkList from "../ClassWork/ClassWorkList";
import HomeWorkList from "../HomeWork/HomeWorkList";
import { StudentDivisionListProps } from "@/interface/student/student";
import Link from "next/link";
import useIsTeacher from "@/components/Utilities/isTeacher";

const Menu = [
  { name: "Class Work", icon: AutoStories, icon2: null },
  { name: "Home Work", icon: House, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function StudentView({
  session,
  orgId,
  divisionId,
  isTeacher,
}: StudentDivisionListProps) {
  const [tabs, setTabs] = useState(0);
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
  };

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Fingerprint className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Unique Id</p>
              <p className="tw-view-text">{studentDetails?.uniqueId ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">First Name</p>
              <p className="tw-view-text">{studentDetails.firstName ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Middle Name</p>
              <p className="tw-view-text">
                {studentDetails?.middleName ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Last Name</p>
              <p className="tw-view-text">{studentDetails?.lastName ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Cake className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Date of birth</p>
              <p className="tw-view-text">
                {moment(studentDetails?.dob).format("DD-MM-YYYY") ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <Face className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Guardian Name</p>
              <p className="tw-view-text">
                {studentDetails?.guardianName ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <LocalPhone className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Phone Number</p>
              <p className="tw-view-text">
                {studentDetails?.guardianPhoneNumber ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <House className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Pending Homework</p>
              <p className="tw-view-text">
                {studentDetails?.pendingHomeWork ?? "--"}
                <AccessTime className="tw-view-icon text-yellow-500 " />
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <AutoStories className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Pending Classwork</p>
              <p className="tw-view-text">
                {studentDetails?.pendingClassWork ?? "--"}
                <AccessTime className="tw-view-icon text-yellow-500 " />
              </p>
            </div>
          </Grid>

          <Grid xs={12} sm={12} md={12} item className="tw-grid relative">
            <Box sx={{ width: "100%" }}>
              <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                <Tabs
                  value={tabs}
                  onChange={handleTabChange}
                  TabIndicatorProps={{
                    sx: {
                      backgroundColor: "#0d9c82",
                    },
                  }}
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
                  <ClassWorkList
                    studentId={studentDetails?.id}
                    divisionId={divisionId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={1}>
                  <HomeWorkList
                    studentId={studentDetails?.id}
                    divisionId={divisionId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
              </Box>
            </Box>
            {isTeacher && (
              <Link
                className="text-[14px] text-[#039c7f] underline pt-5 absolute right-0 top-4"
                href={`/student/${studentDetails?.id}`}
              >
                Student Record
              </Link>
            )}
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={430} />
      )}
    </div>
  );
}
