import { EventNote } from "@mui/icons-material";
import moment from "moment";
import Cookies from "js-cookie";
import React from "react";

export default function DashboardAcademic({ academic }: { academic: any }) {
  Cookies.set("academicId", academic?.i, { expires: 7 });
  return (
    <div className="w-full bg-white p-2  rounded-sm shadow-sm  h-[28vh]">
      <div className="flex w-full flex-wrap pb-3  relative -ml-1">
        <div className="flex  w-full flex-col">
          <div className="flex  w-full flex-row flex-wrap items-center justify-center px-4 py-4">
            <div className="flex w-full">
              <span className="items-center px-4 py-4 m-auto bg-purple-200 rounded-full hover:bg-purple-300">
                <EventNote className="items-center !w-8 !h-8 m-auto text-purple-500 hover:text-purple-600" />
              </span>
            </div>
            <div className="flex-1 pl-1 pt-5">
              <div className="text-[16px] text-center font-medium text-gray-400 z-20">
                {academic?.n ?? "--"}
              </div>
              <div className="text-[14px] text-center font-medium text-gray-600  z-20">
                {academic?.n ? moment(academic?.s).format("DD-MM-YYYY") : "--"}{" "}
                -{" "}
                {academic?.n ? moment(academic?.e).format("DD-MM-YYYY") : "--"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
