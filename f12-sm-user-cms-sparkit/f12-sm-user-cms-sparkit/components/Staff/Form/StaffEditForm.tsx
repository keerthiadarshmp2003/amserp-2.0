import { Box, Tab, Tabs, Tooltip } from "@mui/material";
import RemoteBackButton from "../../RemoteService/RemoteBackButton";
import { useState } from "react";
import { useRouter } from "next/router";
import { Fingerprint, Settings, TaskAlt, Work } from "@mui/icons-material";
import StaffPersonalForm from "./Personal";
import StaffWorkInfoForm from "./WorkInfo";

const Menu = [
  { name: "Personal", icon: Fingerprint, icon2: null },
  { name: "Work Information", icon: Work, icon2: null },
  { name: "HR Settings", icon: Settings, icon2: null },
];
function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function StaffEditForm({ session, orgId, staffId }: any) {
  const router = useRouter();
  const tabsNumber: any = Number(router?.query?.tab) === 1 ? 1 : 0;
  const [tabs, setTabs] = useState(tabsNumber);
  const handleChangeTab = (position: number) => {
    setTabs(position);
  };

  const CustomTabLabel = ({ icon1, icon2, label, index }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
        {index <= 1 - 1 && icon1 && <Box sx={{ mr: 1 }}>{icon1}</Box>}
      </Box>
    );
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    {
      staffId && setTabs(newValue);
    }
  };

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton url={"/student"} title="Staff Form" />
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
      </Box>
      <CustomTabPanel value={tabs} index={0}>
        <StaffPersonalForm />
      </CustomTabPanel>
      <CustomTabPanel value={tabs} index={1}>
        <StaffWorkInfoForm />
      </CustomTabPanel>
    </div>
  );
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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
