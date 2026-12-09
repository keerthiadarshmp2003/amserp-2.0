import {
  AppRegistration,
  Category,
  CreditScore,
  HowToRegRounded,
  InsertChart,
  InsertChartOutlined,
  LibraryBooks,
} from "@mui/icons-material";
import { Box, Tab, Tabs } from "@mui/material";
import React, { useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { OnBoardingListProps } from "@/interface/onboarding/onboarding";
import { CustomTabs } from "../../Utilities/CustomTabs";
import ConsolidatedReport from "../Consolidated/ConsolidatedReport";
import SchoolFeeReport from "../SchooFee/SchoolFeeReport";
import CourseWisePaidReport from "../CourseWisePaid/CourseWisePaidReport";
import CollectiveReport from "../Collective/CollectiveReport";

const Menu = [
  { name: "Collective Report", icon: LibraryBooks, icon2: null },
  { name: "Consolidated Report", icon: Category, icon2: null },
  { name: "School Fee Register", icon: AppRegistration, icon2: null },
  { name: "Class Report", icon: InsertChartOutlined, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function FeePaidReport({ orgId, session }: OnBoardingListProps) {
  const [tabs, setTabs] = useState(0);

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
  };

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Fee Paid Report"
        Icon={HowToRegRounded}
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
        <CustomTabs value={tabs} isView={true} index={0}>
          <CollectiveReport orgId={orgId} session={session} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <ConsolidatedReport orgId={orgId} session={session} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={2}>
          <SchoolFeeReport orgId={orgId} session={session} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={3}>
          <CourseWisePaidReport orgId={orgId} session={session} />
        </CustomTabs>
      </Box>
    </>
  );
}
