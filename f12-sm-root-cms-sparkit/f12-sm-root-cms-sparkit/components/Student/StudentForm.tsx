import React, { useState } from "react";
import RemoteBackButton from "../RemoteService/RemoteBackButton";
import { Box, Tab, Tabs, Tooltip } from "@mui/material";
import {
  ContactEmergency,
  FamilyRestroom,
  Fingerprint,
  LocalHospital,
  School,
  SupervisorAccount,
  TaskAlt,
} from "@mui/icons-material";
import StudentPersonalForm from "./Form/StudentPersonalForm";
import { useRouter } from "next/router";
import StudentContactForm from "./Form/StudentContactForm";
import StudentGuardianForm from "./Form/StudentGuardianForm";
import StudentparentForm from "./Form/StudentParentsForm";
import StudentHealthForm from "./Form/StudentHealthForm";
import StudentPreviousQualificationForm from "./Form/StudentPreviousQualificationForm";
import { useSelector } from "react-redux";

const Menu = [
  { name: "Personal", icon: Fingerprint, icon2: null },
  { name: "Contact", icon: ContactEmergency, icon2: null },
  { name: "Guardian", icon: SupervisorAccount, icon2: null },
  { name: "Parents", icon: FamilyRestroom, icon2: null },
  { name: "Health", icon: LocalHospital, icon2: null },
  { name: "Previous Qualification", icon: School, icon2: null },
];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box
          sx={{
            backgroundColor: "#fff",
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            minHeight: "58vh",
          }}
        >
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function StudentForm({ session, orgId, studentId }: any) {
  const router = useRouter();
  const [isCountFirst, setIsCountFirst] = useState(true);
  const tabsNumber: any = Number(router?.query?.tab) === 1 ? 1 : 0;
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const [tabs, setTabs] = useState(tabsNumber);

  const handleChangeTab = (position: number) => {
    setTabs(position);
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    {
      studentId && setTabs(newValue);
    }
  };

  const handleFirst = () => {
    setIsCountFirst(false);
  };

  const CustomTabLabel = ({ icon1, icon2, label, index }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
        {index <= studentDetails.count - 1 && icon1 && (
          <Box sx={{ mr: 1 }}>{icon1}</Box>
        )}
      </Box>
    );
  };

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton url={"/student"} title="Student Form" />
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
              const Icon2 = row.icon2;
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
                      icon1={
                        <Tooltip arrow title="Completed">
                          <TaskAlt sx={{}} className="text-[#079f83] ml-1 " />
                        </Tooltip>
                      }
                      index={index}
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
        <CustomTabPanel value={tabs} index={0}>
          <StudentPersonalForm
            handleFirst={handleFirst}
            isCountFirst={isCountFirst}
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
            orgId={orgId}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabs} index={1}>
          <StudentContactForm
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabs} index={2}>
          <StudentGuardianForm
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabs} index={3}>
          <StudentparentForm
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabs} index={4}>
          <StudentHealthForm
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabs} index={5}>
          <StudentPreviousQualificationForm
            handleChangeTab={handleChangeTab}
            studentId={studentId}
            session={session}
          />
        </CustomTabPanel>
      </Box>
    </div>
  );
}
