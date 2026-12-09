import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import { Button, Divider, Grid, Tooltip } from "@mui/material";
import BatchList from "./Batch/BatchList";
import { ClassViewProps } from "@/interface/class/class";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import {
  CalendarToday,
  Check,
  ContentPaste,
  Description,
  Folder,
  Grading,
  LensBlur,
  LibraryBooks,
  MeetingRoom,
  ToggleOn,
  Upload,
} from "@mui/icons-material";
import { fetchClassView } from "@/redux/slice/class/classViewSlice";
import capitalizeFirstLetter from "../Utilities/CapitalizeFirstLetter";
import RemoteBackButton from "../RemoteService/RemoteBackButton";
import RemoteModal from "../RemoteService/RemoteModal";
import ClassForm from "./ClassForm";
import Image from "next/image";
import SyllabusForm from "./SyllabusForm";
import FileView from "../Utilities/FileView";

export default function ClassView({ orgId, session, classId }: ClassViewProps) {
  const classDetails = useSelector((state: any) => state.classStoreView.data);
  const status = useSelector((state: any) => state.classStoreView.status);
  const dispatch = useDispatch<any>();
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });
  const [modalSyllabusState, setModalSyllabusState] = useState<any>({
    isOpen: false,
    title: "",
  });
  const [modalSyllabusViewState, setModalSyllabusViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const openClass = (id: string) => {
    getClassDetails();
    setModalState({
      title: "Class Details",
      isOpen: true,
      id: id,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      id: "",
    });
  };

  const openSyllabus = () => {
    setModalSyllabusState({
      title: "Syllabus",
      isOpen: true,
    });
  };

  const handleSyllabusClose = () => {
    setModalSyllabusState({
      isOpen: false,
      title: "",
    });
  };

  const openSyllabusView = (url: string, t: string) => {
    setModalSyllabusViewState({
      title: t,
      isOpen: true,
      url: url,
    });
  };

  const handleSyllabusCloseView = () => {
    setModalSyllabusViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const extractAfterPrefix = (filePath: string | undefined) => {
    console.log("filePath:", filePath);
    if (!filePath) {
      console.warn("filePath is undefined or null");
      return "";
    }

    const parts = filePath.split(`SYLLABUS_DOC/`);
    return parts.length > 1 ? parts[1] : "";
  };

  const limitLetter = (text: string) => {
    return text && text.length > 20 ? `${text.substring(0, 20)}...` : text;
  };

  const getClassDetails = () => {
    dispatch(fetchClassView({ session, id: classId }));
  };

  useEffect(() => {
    if (classId) {
      getClassDetails();
    }
  }, [classId]);

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton title="Class Details" handleEdit={openClass} />
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px] ">
            <Grid sm={12} md={12} item className="!mb-2">
              <Divider />
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <MeetingRoom className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title"> Class Name</p>
                <p className="tw-view-text">
                  {classDetails?.className ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <LensBlur className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title"> Class Code</p>

                <p className="tw-view-text">
                  {classDetails?.classCode ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <ContentPaste className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Attendence Type</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(classDetails?.attendenceType) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <Grading className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Min Attendence</p>
                <p className="tw-view-text">
                  {classDetails?.minAttendence ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <CalendarToday className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Total Working Days</p>
                <p className="tw-view-text">
                  {classDetails?.totalWorkingDays ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <LibraryBooks className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Syllabus</p>
                <p className="tw-view-text">
                  {classDetails?.syllabusName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <Check className="tw-view-icon" />
              <div className="tw-grid">
                <p className="tw-view-text">
                  <p className="tw-view-text-title">Status</p>
                  <p
                    className={`${
                      classDetails?.status
                        ? "active-status-view"
                        : "rejected-status-view"
                    }`}
                  >
                    {classDetails.status ? "Active" : "Inactive"}
                  </p>
                </p>
              </div>
            </Grid>
            <Grid item xs={12} sm={4} md={3} className="!-mt-[5px]">
              <p className="tw-view-text-title">Upload Lession Plan</p>
              <Button
                sx={{ textTransform: "none", width: "100px" }}
                onClick={openSyllabus}
                className={`!text-[12px] !bg-black !mt-1 hover:!bg-blue-700 !text-white !py-[4px] !px-[10px] !rounded-lg`}
              >
                Upload <Upload className="ml-1 !w-[20px] !h-[20px]" />
              </Button>
            </Grid>
            {classDetails?.description &&
              classDetails?.description?.length > 0 && (
                <Grid xs={12} sm={12} md={12} item className="tw-grid">
                  <Description className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Description</p>
                    <p className="tw-view-text">
                      {classDetails?.description ?? "--"}
                    </p>
                  </div>
                </Grid>
              )}
            {classDetails?.syllabusImgUrl?.length > 0 && (
              <Grid xs={12} sm={12} md={12} item className="tw-grid">
                <Folder className="tw-view-icon" />
                <div>
                  <p className="tw-view-text-title">Lesson plan</p>
                  <div className="flex flex-wrap ">
                    {classDetails?.syllabusImgUrl?.map((row: any) => {
                      const fileName = extractAfterPrefix(row?.sim);
                      const limitedFileName = limitLetter(fileName);
                      const fileExtension = fileName
                        .split(".")
                        .pop()
                        ?.toLowerCase();

                      return (
                        <div
                          key={row?.sim}
                          onClick={() => openSyllabusView(row?.sim, row?.t)}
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
                            alt="Lesson plan"
                          />
                          <p className="tw-view-text text-center w-[100px] !text-[12px]">
                            {row?.t && row?.t?.length > 0 ? row?.t : <p>--</p>}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Grid>
            )}
            <Grid sm={12} md={12} item>
              <Divider />
            </Grid>
            <Grid sm={12} md={12} item>
              <BatchList
                isMain={false}
                classId={classId}
                orgId={orgId}
                session={session}
              />
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}

      <RemoteModal
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={`${modalState?.id ? "Update" : "Create"} Class`}
        width={"sm"}
        modalBody={
          <ClassForm
            orgId={orgId}
            classId={classDetails?.id}
            handleClose={handleClose}
            handleLoadApi={getClassDetails}
            session={session}
          />
        }
      />

      <RemoteModal
        open={modalSyllabusState.isOpen}
        handleClose={handleSyllabusClose}
        modalTitle={`Upload Lesson Plan`}
        width={"xs"}
        modalBody={
          <SyllabusForm
            orgId={orgId}
            classId={classDetails?.id}
            handleClose={handleSyllabusClose}
            handleLoadApi={getClassDetails}
            session={session}
          />
        }
      />

      <RemoteModal
        open={modalSyllabusViewState.isOpen}
        handleClose={handleSyllabusCloseView}
        modalTitle={modalSyllabusViewState.title}
        width={"md"}
        modalBody={<FileView link={modalSyllabusViewState.url} />}
      />
    </div>
  );
}
