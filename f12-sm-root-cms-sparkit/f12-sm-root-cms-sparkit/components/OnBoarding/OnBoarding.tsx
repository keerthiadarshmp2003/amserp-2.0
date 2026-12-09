import {
  Bloodtype,
  CalendarMonth,
  Category,
  Download,
  FileCopy,
  Forum,
  MeetingRoom,
  Upload,
  UploadFile,
} from "@mui/icons-material";
import { Box, Tab, Tabs } from "@mui/material";
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { OnBoardingListProps } from "@/interface/onboarding/onboarding";
import { CustomTabs } from "../Utilities/CustomTabs";
import OnBoardingUpload from "./OnBoardUpload/OnBoardingUpload";
import OnBoardFileList from "./OnBoardList/OnBoardFileList";
import OnBoardingCard from "./OnBoardingCard";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import OnBoardingClassCard from "./OnBoardingClassCard";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import OnboardingMultArrayCard from "./OnboardingMultArrayCard";
import { useRouter } from "next/router";
import OnBoardingUpdate from "./OnBoardingUpdate";
import OnBoardingExport from "./OnBoardingExport";
import OnBoardingDynamicCard from "./OnBoardingDynamicCard";

const Menu = [
  { name: "Onboarding File Upload", icon: UploadFile, icon2: null },
  { name: "Onboarding File List", icon: FileCopy, icon2: null },
  { name: "Export Data", icon: Download, icon2: null },
  { name: "Update Data", icon: Upload, icon2: null },
];

const MiniMenu = [
  { name: "Blood Group", icon: Bloodtype, icon2: null },
  { name: "Category, Religion, Caste & House", icon: Category, icon2: null },
  { name: "Class & Division", icon: MeetingRoom, icon2: null },
  { name: "Academic Year", icon: CalendarMonth, icon2: null },
];

const bloodGroup = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const category = [
  "General",
  "General(EWS)",
  "SOS Sibling",
  "NPOL",
  "NIOS",
  "PTA",
  "PTA Sibling",
  "OBC",
  "OEC",
  "SC/ST",
  "Other",
];
const religion = [
  "Hinduism",
  "Islam",
  "Christianity",
  "Sikhism",
  "Buddhism",
  "Jainism",
  "Judaism",
  "Other",
];
const caste = [
  "Brahmin",
  "Nambudiri",
  "Kshatriya",
  "Nair",
  "Ambalavasi",
  "Syrian Catholic",
  "Latin Catholic",
  "Christian",
  "Thiyya",
  "Ezhava",
  "Vishwakarma",
  "Muslim",
  "Kaniyan",
  "Kurichyan",
  "Nadar",
  "Mannan",
  "Kurava",
  "Vannan",
  "Chakkala",
  "Kalinga",
  "Yadav",
  "Kani",
  "Mala Arayan",
  "Mala Vedan",
  "Muthuvan",
  "Urali",
  "Paliyan",
  "Adiyan",
  "Irular",
  "Paniyan",
  "Pulayan",
  "Paravan",
  "Moopan",
  "Mala Pandaram",
  "Kurumban",
  "Mudugan",
  "Others",
];
const house = ["Red", "Yellow", "Green", "Blue"];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function OnBoardingViewList({
  orgId,
  session,
}: OnBoardingListProps) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const academics = useSelector((state: any) => state.academicStoreList.data);
  const [tabs, setTabs] = useState(() => (router?.query?.tab ? 1 : 0));
  const [miniTabs, setMiniTabs] = useState(0);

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

  const handleMiniTabChange = (
    event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMiniTabs(newValue);
  };

  const getAcademicList = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  useEffect(() => {
    getAcademicList();
  }, []);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Onboarding"
        Icon={UploadFile}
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
          <OnBoardingUpload setTabs={setTabs} session={session} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={1}>
          <OnBoardFileList session={session} orgId={orgId} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={2}>
          <OnBoardingExport session={session} orgId={orgId} />
        </CustomTabs>
        <CustomTabs value={tabs} isView={true} index={3}>
          <OnBoardingUpdate session={session} orgId={orgId} />
        </CustomTabs>
        <div className="h-full w-full flex   flex-col overflow-hidden pb-5 ">
          <div className="mb-2 w-full px-5 flex justify-between items-center">
            <h2 className="text-xl text-left font-semibold flex items-center text-[#039c7f] ">
              <Forum className=" text-[#039c7f] mr-1" /> Upload Tips
            </h2>
          </div>
          <span className="text-[14px] pl-5">
            This table displays all the master data you’ve created in the ERP.
            Please ensure to copy these values into the designated cells of the
            Excel template
          </span>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={miniTabs}
              onChange={handleMiniTabChange}
              TabIndicatorProps={{
                sx: {
                  backgroundColor: "#0d9c82",
                },
              }}
              variant="scrollable"
              scrollButtons
              aria-label="visible arrows tabs example"
            >
              {MiniMenu?.map((row: any, index: number) => {
                const Icon = row.icon;
                return (
                  <Tab
                    key={index}
                    sx={{
                      textTransform: "none",
                      color: miniTabs === index ? "#0d9c82" : "black",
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
          <CustomTabs value={miniTabs} isView={true} index={0}>
            <OnBoardingCard title="Blood Group" data={bloodGroup} />
          </CustomTabs>
          <CustomTabs value={miniTabs} isView={true} index={1}>
            <div className="flex">
              <OnBoardingDynamicCard
                session={session}
                orgId={orgId}
                title="Feewaiver"
                data={category}
                type="feewaiver"
              />
              <OnBoardingDynamicCard
                session={session}
                orgId={orgId}
                title="Religion"
                data={religion}
                type="RELIGION"
              />
              <OnBoardingDynamicCard
                session={session}
                orgId={orgId}
                title="Caste"
                data={caste}
                type="CASTE"
              />
              <OnBoardingDynamicCard
                session={session}
                orgId={orgId}
                title="House"
                data={house}
                type="HOUSE"
              />
            </div>
          </CustomTabs>
          <CustomTabs value={miniTabs} isView={true} index={2}>
            <OnBoardingClassCard orgId={orgId} session={session} />
          </CustomTabs>
          <CustomTabs value={miniTabs} isView={true} index={3}>
            <OnboardingMultArrayCard data={academics} title={"Academic Year"} />
          </CustomTabs>
        </div>
      </Box>
    </>
  );
}
