import {
  FiberManualRecord,
  FileUpload,
  Forum,
  InsertDriveFile,
  InsertDriveFileOutlined,
  WarningAmber,
} from "@mui/icons-material";
import { Button, IconButton } from "@mui/material";
import React, { useState } from "react";
import RemoteModal from "../../RemoteService/RemoteModal";
import OnBoardFileForm from "./OnBoardFileForm";

export default function OnBoardingUpload({
  session,
  setTabs,
}: {
  session: any;
  setTabs: any;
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
          <Button
            sx={{
              textTransform: "none",
            }}
            onClick={openFile}
            color="primary"
            className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 rounded-[5px] shadow-sm "
          >
            <FileUpload className="text-white" /> Upload File
          </Button>
          <p className="text-[12px] text-center pt-2 text-gray-700 mb-4">
            The file must be in Excel or CSV format.
          </p>
        </div>
        <div className="h-full w-full flex items-center justify-center flex-col overflow-hidden">
          <div
            onClick={downloadFile}
            className="mb-2 w-full px-5 flex justify-between items-center"
          >
            <h2 className="text-xl text-left font-semibold flex items-center text-[#039c7f] ">
              <WarningAmber className=" text-[#039c7f] mr-1" /> Instructions
            </h2>
            <div className="bg-[#26a69a] cursor-pointer flex items-center border-[1px] border-[#039c7f] w-[150px]">
              <div className="bg-[#028f74] p-1">
                <InsertDriveFileOutlined className="text-white" />
              </div>
              <div>
                <p className="text-white text-center text-[14px] pl-4 font-medium">
                  Sample File
                </p>
              </div>
            </div>
          </div>

          <ul className="list-disc pl-5 space-y-3 text-gray-700">
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                Download the Excel template from the above link.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                For a successful data import, the data in the import file must
                be formatted correctly and must match data in ERP for master
                data.{" "}
                <a href="#" className="text-[#039c7f] hover:underline">
                  Click here
                </a>{" "}
                to see all master data.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                Please make sure all the mandatory fields have values in the
                Excel.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                The guardian email ID is used to identify siblings. Use unique
                email IDs for each guardian, and for siblings, you can use the
                same guardian email ID.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                All dates should be in the format yyyy-mm-dd (e.g., 2019-10-20).
              </span>
            </li>
          </ul>
        </div>
      </div>{" "}
      <RemoteModal
        open={modalFileState.isOpen}
        handleClose={handleFileClose}
        modalTitle={`Upload File`}
        width={"xs"}
        modalBody={
          <OnBoardFileForm
            handleClose={() => {
              handleFileClose();
              setTabs(1);
            }}
            session={session}
          />
        }
      />
    </div>
  );
}
