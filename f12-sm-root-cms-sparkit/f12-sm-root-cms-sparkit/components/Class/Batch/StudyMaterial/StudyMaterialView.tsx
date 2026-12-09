import React, { useState } from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";
import {
  CalendarMonth,
  Check,
  Description,
  Folder,
  Person,
  Subject,
  Subtitles,
} from "@mui/icons-material";
import Image from "next/image";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";

export default function StudyMaterialView() {
  const studyMaterialDetails = useSelector(
    (state: any) => state.studyMaterialStoreView.data
  );
  const status = useSelector(
    (state: any) => state.studyMaterialStoreView.status
  );
  const [modalDocumentViewState, setModalDocumentViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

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
    const parts = filePath.split(`STUDY_MATERIAL_DOC/`);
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
                {studyMaterialDetails?.title ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Subject className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Subject</p>
              <p className="tw-view-text">
                {studyMaterialDetails?.subject ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created By</p>
              <p className="tw-view-text">
                {studyMaterialDetails?.createdBy ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text">
                {moment(studyMaterialDetails?.createdDate).format(
                  "DD-MM-YYYY"
                ) ?? "--"}
              </p>
            </div>
          </Grid>
          {/* <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Check className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {studyMaterialDetails?.status ?? "--"}
              </p>
            </div>
          </Grid> */}
          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <Description className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Description</p>
              <p className="tw-view-text">
                {studyMaterialDetails?.description ?? "--"}
              </p>
            </div>
          </Grid>
          {studyMaterialDetails?.attachment?.length > 0 && (
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <Folder className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Attachment</p>
                <div className="flex flex-wrap ">
                  {studyMaterialDetails?.attachment?.map((row: any) => {
                    const fileName = extractAfterPrefix(row?.fn);
                    const limitedFileName = limitLetter(fileName);
                    const fileExtension = fileName
                      .split(".")
                      .pop()
                      ?.toLowerCase();
                    return (
                      <div
                        key={row?.fn}
                        onClick={() => openDocumentView(row?.fu, fileName)}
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
          )}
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
