import React, { useState } from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Box, Grid, Tab, Tabs, Tooltip } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";
import {
  AccessTime,
  AccountCircle,
  CalendarMonth,
  Check,
  Description,
  EscalatorWarning,
  Event,
  Folder,
  Person,
  Subject,
  Subtitles,
} from "@mui/icons-material";
import Image from "next/image";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";
import { CustomTabs } from "@/components/Utilities/CustomTabs";

const Menu = [
  { name: "Students", icon: EscalatorWarning, icon2: null },
  { name: "Attachments", icon: Folder, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function HomeWorkView({ studentId }: { studentId: string }) {
  const homeWorkStudentData = useSelector(
    (state: any) => state.homeWorkStudentStoreView.data
  );
  const homeWorkData = useSelector(
    (state: any) => state.homeWorkStoreView.data
  );
  const homeWorkStudentStatus = useSelector(
    (state: any) => state.homeWorkStudentStoreView.status
  );
  const homeWorkStatus = useSelector(
    (state: any) => state.homeWorkStoreView.status
  );
  const homeWorkDetails =
    typeof studentId !== "undefined" ? homeWorkStudentData : homeWorkData;
  const status =
    typeof studentId !== "undefined" ? homeWorkStudentStatus : homeWorkStatus;
  const [tabs, setTabs] = useState(0);
  const [modalDocumentViewState, setModalDocumentViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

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

  const openDocumentView = (url: string, t: string) => {
    setModalDocumentViewState({
      title: t,
      isOpen: true,
      url: url,
    });
  };

  const handleDocumentCloseView = () => {
    setModalDocumentViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const extractAfterPrefix = (filePath: string) => {
    const parts = filePath.split(`HOMEWORK_DOC/`);
    return parts.length > 1 ? parts[1] : "";
  };

  const limitLetter = (text: string) => {
    return text && text.length > 20 ? `${text.substring(0, 20)}...` : text;
  };

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Subtitles className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Title</p>
              <p className="tw-view-text">
                {limitLetter(homeWorkDetails?.title) ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Subject className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Subject</p>
              <p className="tw-view-text">{homeWorkDetails?.subject ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created By</p>
              <p className="tw-view-text">
                {homeWorkDetails?.createdBy ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text">
                {moment(homeWorkDetails?.createdDate).format("DD-MM-YYYY") ??
                  "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Event className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Due Date</p>
              <p className="tw-view-text">
                {moment(homeWorkDetails?.dueDate).format("DD-MM-YYYY") ?? "--"}
              </p>
            </div>
          </Grid>
          {/* <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Check className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {homeWorkDetails?.status ? "Active" : "Inactive"}
              </p>
            </div>
          </Grid> */}
          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <Description className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Description</p>
              <p className="tw-view-text">
                {homeWorkDetails?.description ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={12} md={12}>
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
                  aria-label="visible arrows tabs example"
                >
                  {Menu?.map((row: any, index: number) => {
                    const Icon = row.icon;

                    if (typeof studentId !== "undefined" && index === 0) {
                      return null;
                    }

                    if (
                      homeWorkDetails?.attachment?.length === 0 &&
                      index === 1
                    ) {
                      return null;
                    }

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
              <CustomTabs
                value={tabs}
                isView={true}
                index={typeof studentId !== "undefined" ? 1 : 0}
              >
                {homeWorkDetails?.students &&
                  homeWorkDetails?.students?.length > 0 &&
                  homeWorkDetails?.students?.map((row: any) => (
                    <Grid
                      xs={12}
                      sm={12}
                      md={12}
                      key={row?.i}
                      item
                      className="tw-grid pt-4 flex items-center"
                    >
                      <Grid xs={2} sm={2} md={2}>
                        {row?.si ? (
                          <img
                            src={row?.si}
                            className="w-[50px] h-[50px] rounded-full "
                            alt={`Student`}
                          />
                        ) : (
                          <AccountCircle className="tw-view-icon !w-[55px] !h-[55px]" />
                        )}
                      </Grid>
                      <Grid xs={10} sm={10} md={10} className="my-auto">
                        {row?.st ?? "-- "}
                        <p className="text-[10px] text-gray-500">
                          {row?.ab ?? "--"}
                        </p>
                      </Grid>
                      <Grid xs={2} sm={2} md={2} className="my-auto">
                        {row?.ic ? (
                          <Tooltip arrow title="Home work completed">
                            <Check className="tw-view-icon" />
                          </Tooltip>
                        ) : (
                          <Tooltip arrow title="Home work not completed">
                            <AccessTime className="tw-view-icon !text-yellow-500" />
                          </Tooltip>
                        )}
                      </Grid>
                    </Grid>
                  ))}
              </CustomTabs>
              {homeWorkDetails?.attachment &&
                homeWorkDetails?.attachment?.length > 0 && (
                  <CustomTabs
                    value={tabs}
                    isView={true}
                    index={typeof studentId !== "undefined" ? 0 : 1}
                  >
                    <Grid xs={12} sm={12} md={12} item className="tw-grid">
                      <div className="pt-4">
                        <div className="flex flex-wrap ">
                          {homeWorkDetails?.attachment?.map((row: any) => {
                            const fileName = extractAfterPrefix(row?.fn);
                            const limitedFileName = limitLetter(fileName);
                            const fileExtension = fileName
                              .split(".")
                              .pop()
                              ?.toLowerCase();

                            return (
                              <div
                                key={row?.fn}
                                onClick={() =>
                                  openDocumentView(row?.fu, fileName)
                                }
                                className="flex cursor-pointer flex-col justify-start items-center w-[150px] h-[150px]"
                              >
                                <Image
                                  src={
                                    fileExtension === "pdf"
                                      ? "/images/pdf.png"
                                      : "/images/image.png"
                                  }
                                  width={100}
                                  height={100}
                                  alt="Attachment"
                                />
                                <p className="tw-view-text text-center w-[100px] !text-[12px]">
                                  {limitedFileName ?? "--"}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </Grid>
                  </CustomTabs>
                )}
            </Box>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={430} />
      )}

      <RemoteModal
        open={modalDocumentViewState.isOpen}
        handleClose={handleDocumentCloseView}
        modalTitle={modalDocumentViewState.title}
        width={"md"}
        modalBody={<FileView link={modalDocumentViewState.url} />}
      />
    </div>
  );
}
