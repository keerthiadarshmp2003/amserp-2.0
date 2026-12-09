import React, { useEffect, useState } from "react";
import RemoteBackButton from "../RemoteService/RemoteBackButton";
import { Box, Tab, Tabs } from "@mui/material";
import {
  ContactEmergency,
  FamilyRestroom,
  Fingerprint,
  LocalHospital,
  Money,
  School,
  SupervisorAccount,
} from "@mui/icons-material";
import { useRouter } from "next/router";
import StudentPersonalView from "./View/StudentPersonalView";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { useDispatch } from "react-redux";
import StudentContactView from "./View/StudentContactView";
import StudentGuardianView from "./View/StudentGuardianView";
import StudentParentsView from "./View/StudentParentsView";
import StudentHealthView from "./View/StudentHealthView";
import { CustomTabs } from "../Utilities/CustomTabs";
import StudentPreviousQualificationView from "./View/StudentPreviousQualificationVIew";
import StudentFinancialView from "./View/StudentFinancialView";

const Menu = [
  { name: "Personal", icon: Fingerprint, icon2: null },
  { name: "Contact", icon: ContactEmergency, icon2: null },
  { name: "Guardian", icon: SupervisorAccount, icon2: null },
  { name: "Parents", icon: FamilyRestroom, icon2: null },
  { name: "Health", icon: LocalHospital, icon2: null },
  { name: "Previous Qualification", icon: School, icon2: null },
  { name: "Financial Information", icon: Money, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function StudentView({ session, studentId }: any) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const tabsNumber: any = Number(router?.query?.tab) === 1 ? 1 : 0;
  const [tabs, setTabs] = useState(tabsNumber);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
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

  const getStudentDetails = () => {
    dispatch(
      fetchStudentView({
        session,
        id: studentId,
        type:
          tabs === 0
            ? "personal"
            : tabs === 1
            ? "contact"
            : tabs === 2
            ? "guardian"
            : tabs === 3
            ? "parents"
            : tabs === 4
            ? "health"
            : tabs === 5
            ? "previous"
            : tabs === 6
            ? "personal"
            : "",
      })
    );
  };

  useEffect(() => {
    if (studentId) {
      getStudentDetails();
    }
  }, [studentId, tabs]);

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton title="Student Details" />
      <Box sx={{ width: "100%" }}>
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
          <StudentPersonalView
            session={session}
            handleApi={getStudentDetails}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <StudentContactView />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={2}>
          <StudentGuardianView />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={3}>
          <StudentParentsView />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={4}>
          <StudentHealthView />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={5}>
          <StudentPreviousQualificationView
            session={session}
            handleApi={getStudentDetails}
          />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={6}>
          <StudentFinancialView
            session={session}
            handleApi={getStudentDetails}
          />
        </CustomTabs>
      </Box>
    </div>
  );
}
