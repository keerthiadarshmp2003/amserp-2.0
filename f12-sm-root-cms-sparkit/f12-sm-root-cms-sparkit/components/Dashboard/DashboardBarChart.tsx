import React from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import moment from "moment";
import { Square } from "@mui/icons-material";
import useIsTeacher from "../Utilities/isTeacher";

interface Attendance {
  d: string;
  p: number;
  a: number;
}

export default function DashboardBarChart({ attendance }: { attendance: any }) {
  const isTeacher = useIsTeacher();
  const processData = (data: Attendance[]): Attendance[] => {
    const startOfWeekDate = moment().startOf("isoWeek");

    const dataMap = new Map<string, Attendance>();
    data.forEach((item) => {
      const date = moment(item.d).format("YYYY-MM-DD");
      dataMap.set(date, item);
    });

    const weekData: Attendance[] = [];
    for (let i = 0; i < 7; i++) {
      const formattedDate = startOfWeekDate
        .clone()
        .add(i, "days")
        .format("YYYY-MM-DD");
      const dayData = dataMap.get(formattedDate) || {
        d: formattedDate,
        p: 0,
        a: 0,
      };
      weekData.push(dayData);
    }

    return weekData;
  };

  const weekData = processData(attendance);
  const currentDate = new Date();
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const presentData = weekData.map((day) => day.p);
  const absentData = weekData.map((day) => day.a);

  return (
    <div className=" h-[60vh] bg-white divide-y rounded-sm shadow-sm xl:divide-x xl:divide-y-0">
      <div className="pl-5 pt-4">
        <div className="w-full flex justify-between">
          <div className="text-[16px] font-medium text-gray-600">
            {moment(currentDate).format("DD-MM-YYYY")}
          </div>
          <div className="flex pr-5">
            <div className=" text-gray-400 text-[12px] mr-2">
              <Square className="text-[#02b2af] items-center" /> Present
            </div>{" "}
            <div className=" text-gray-400 text-[12px]">
              <Square className="text-[#2e96ff] items-center" /> Absent
            </div>
          </div>
        </div>

        <div className=" text-gray-400 text-[12px] ">Attendance</div>
      </div>
      <div className="flex items-end overflow-y-scroll h-[82%] pl-2">
        <BarChart
          series={[{ data: presentData }, { data: absentData }]}
          className="!h-full"
          xAxis={[{ data: daysOfWeek, scaleType: "band" }]}
          margin={{ top: 10, bottom: 30, left: 20, right: 20 }}
        />
      </div>
    </div>
  );
}
