import RemoteBackButton from "@/components/RemoteService/RemoteBackButton";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import {
  ContactEmergency,
  Fingerprint,
  Settings,
  Work,
} from "@mui/icons-material";
import { Box, Tab, Tabs } from "@mui/material";
import { useRouter } from "next/router";
import { useState } from "react";
import StaffPersonalDetails from "./PersonalDetails";
import StaffWorkDetails from "./workDetails";
import StaffHRSettings from "./HRSettings";

const Menu = [
  { name: "Personal", icon: Fingerprint, icon2: null },
  // { name: "Contact", icon: ContactEmergency, icon2: null },
  { name: "Work Information", icon: Work, icon2: null },
  { name: "HR Settings", icon: Settings, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function StaffView({ session, staffId }: any) {
  const router = useRouter();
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

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton title="Staff Details" />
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
          <StaffPersonalDetails session={session} handleApi={() => {}} />
        </CustomTabs>

        <CustomTabs value={tabs} isView={true} index={1}>
          <StaffWorkDetails session={session} handleApi={() => {}} />
        </CustomTabs>

        <CustomTabs value={tabs} isView={true} index={2}>
          <StaffHRSettings session={session} handleApi={() => {}} />
        </CustomTabs>
      </Box>
    </div>
  );
}
