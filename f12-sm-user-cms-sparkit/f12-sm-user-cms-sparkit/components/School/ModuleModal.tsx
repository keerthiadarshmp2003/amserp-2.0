import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import { AddLink, FiberSmartRecord } from "@mui/icons-material";
import { Button, Checkbox, TablePagination } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { MenuList } from "./MenuList";
import { ModuleProps } from "@/interface/school/school";

export default function ModuleModal({
  selectedModules,
  setSelectedModules,
  linkedModuleList,
  handleClose,
}: ModuleProps) {
  const handleSelectedModule = (row: any) => {
    const isChecked = selectedModules.some(
      (module: any) => module.id === row.id
    );

    if (isChecked) {
      setSelectedModules(
        selectedModules.filter((module: any) => module.id !== row.id)
      );
    } else {
      setSelectedModules([...selectedModules, row]);
    }
  };

  const filteredModule = MenuList?.filter(
    (row: any) => !linkedModuleList?.some((module: any) => module.id === row.id)
  );

  return (
    <>
      {status !== "loading" ? (
        <div className="tw-view-container flex justify-between ">
          <>
            <div className="w-[49vh] mr-2">
              <div className="tw-grid">
                <FiberSmartRecord className="tw-view-icon" />
                <p className="tw-view-text">Modules</p>
              </div>
              {filteredModule.map((row: any) => (
                <div
                  key={row?.text}
                  className="my-2  flex items-center justify-between bg-slate-200 shadow-inner rounded-[8px] px-3 py-0 w-full"
                >
                  <p>{row?.text}</p>
                  <Checkbox
                    className="custom-checkbox"
                    checked={selectedModules.some(
                      (module: any) => module.id === row.id
                    )}
                    onClick={() => handleSelectedModule(row)}
                  />
                </div>
              ))}
            </div>
            <div className="w-[49vh] ml-2">
              <div className="tw-grid">
                <FiberSmartRecord className="tw-view-icon" />
                <p className="tw-view-text">Selected Modules</p>
              </div>
              {selectedModules?.map((row: any, index: number) => (
                <div
                  key={row?.text}
                  className="my-2 flex items-center justify-between bg-[#33dcbd61] shadow-inner rounded-[8px] px-3 py-[9px]  w-full"
                >
                  <p>{row?.text}</p>
                </div>
              ))}
              {selectedModules?.length !== 0 && (
                <Button
                  onClick={handleClose}
                  sx={{ textTransform: "none" }}
                  className="tw-button !px-3 !py-[2px] float-end !mb-5 -mt-[50px]"
                >
                  <AddLink className="mr-2" /> Link
                </Button>
              )}
            </div>
          </>
        </div>
      ) : (
        <div className="tw-view-container">
          <RemoteThumbanailShimmer className="!mb-0 !w-full" height={430} />
        </div>
      )}
    </>
  );
}
