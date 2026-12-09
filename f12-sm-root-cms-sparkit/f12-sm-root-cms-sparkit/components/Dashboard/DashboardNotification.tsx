import { ChevronRight, NotificationsActive } from "@mui/icons-material";
import moment from "moment";
import { useState } from "react";
import { LimitWords } from "../Utilities/LimitWords";

function NoticeList({ row }: any) {
  const [isExpand, setIsExpand] = useState(false);

  return (
    <div className="border-1  border-[1px] border-[#d0d0d03b] w-full  flex justify-between items-center">
      <div className="w-full flex items-center">
        <div
          className={`bg-gradient-to-r p-[15px] h-full mr-2 ${
            row.priority === "MEDIUM"
              ? "from-blue-600 to-blue-400"
              : row.priority === "LOW"
              ? "from-green-600 to-green-400"
              : "from-red-600 to-red-400"
          }`}
        ></div>
        <div className="">
          <p className="text-[12px] text-gray-600">
            {isExpand ? row.m : LimitWords(row.m, 5)}
          </p>
          <p className="text-[8px] text-gray-600">
            {moment(row.cd).format("DD-MM-YYYY")}
          </p>
        </div>
      </div>
      {row.m && row.m?.length > 16 && (
        <ChevronRight
          onClick={() => setIsExpand(!isExpand)}
          className={` ${
            row.priority === "MEDIUM"
              ? "text-blue-600 "
              : row.priority === "LOW"
              ? "text-green-600 "
              : "text-red-600"
          } cursor-pointer !ml-auto chevron-right ${isExpand && "open"}`}
        />
      )}
    </div>
  );
}

export default function DashboardNotification({ notifications }: any) {
  return (
    <div className="w-full bg-white p-2  rounded-sm shadow-sm h-[100%]">
      <div className="w-full ">
        <div className="flex items-center justify-center  mb-2">
          <div className="flex mr-2">
            <span className="flex justify-center items-center m-auto !w-7 !h-7 bg-green-200 rounded-full hover:bg-green-300">
              <NotificationsActive className="items-center !w-4 !h-4 m-auto text-green-500 hover:text-green-600" />
            </span>
          </div>
          <div className="text-sm text-gray-400 ">Recent Notices</div>
        </div>
        {/* <Divider /> */}
        <div className="mt-2">
          {notifications && notifications?.length > 0 ? (
            notifications?.map((row: any) => (
              <NoticeList key={row?.id} row={row} />
            ))
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
}
