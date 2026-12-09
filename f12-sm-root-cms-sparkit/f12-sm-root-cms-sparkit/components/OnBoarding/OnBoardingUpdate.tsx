import {
  FiberManualRecord,
  FileUpload,
  Forum,
  InsertDriveFile,
  InsertDriveFileOutlined,
  WarningAmber,
} from "@mui/icons-material";
import { Button, Grid, IconButton } from "@mui/material";
import React, { useState } from "react";
import RemoteModal from "../RemoteService/RemoteModal";
import OnBoardFileForm from "./OnBoardUpload/OnBoardFileForm";
import OnBoardUpdateFileForm from "./OnBoardUpdateFileForm";
import RemoteOnBoardFileUpload from "../RemoteService/RemoteOnBoardFileUpload";
import { toast } from "react-toastify";

export default function OnBoardingUpdate({
  session,
  orgId,
}: {
  session: any;
  orgId: string;
}) {
  const [modalFileState, setModalFileState] = useState<any>({
    isOpen: false,
    title: "",
  });

  const openFile = () => {
    setModalFileState({
      title: "File",
      isOpen: true,
    });
  };

  const handleFileClose = () => {
    setModalFileState({
      isOpen: false,
      title: "",
    });
  };

  const downloadFile = () => {
    window.open("./Sample.xlsx", "_blank");
  };

  return (
    <div className="p-5 min-h-[65vh]">
      <div className="flex justify-normal items-center h-[55vh]">
        <div className="border-[1px] overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px] h-full w-full flex items-center justify-center flex-col ">
          <img
            src="./images/upload.svg"
            alt="img"
            className="object-contain w-[220px]"
          />
          <Grid item xs={12} sm={12} md={12} className="!-mt-[5px]">
            <RemoteOnBoardFileUpload
              session={session}
              toast={toast}
              url={process.env.APIURL}
              handleClose={() => console.log("")}
              title={"title"}
              isUpdate={true}
            />
          </Grid>
          <p className="text-[12px] text-center pt-2 text-gray-700 mb-4">
            The file must be in Excel or CSV format.
          </p>
        </div>
      </div>{" "}
      <RemoteModal
        open={modalFileState.isOpen}
        handleClose={handleFileClose}
        modalTitle={`Upload File`}
        width={"xs"}
        modalBody={
          <OnBoardUpdateFileForm
            handleClose={() => {
              handleFileClose();
            }}
            session={session}
          />
        }
      />
    </div>
  );
}
