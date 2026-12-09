import {
  GroupOutlined,
  House,
  MeetingRoomOutlined,
  NotificationsActive,
  RoomPreferencesOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import CountUp from "react-countup";
import React from "react";
import useIsTeacher from "../Utilities/isTeacher";

const DashboardCard = ({
  studentCount,
  staffCount,
  classCount,
  divisionCount,
  homeWorkCount,
  classworkCount,
  notificationCount,
}: {
  studentCount: number;
  staffCount: number;
  classCount: number;
  divisionCount: number;
  homeWorkCount: number;
  classworkCount: number;
  notificationCount: number;
}) => {
  const isTeacher = useIsTeacher();
  const maxStudentCount = 1000;
  const studentPercentage = (studentCount / maxStudentCount) * 100;
  const maxMemberCount = 1000;
  const memberPercentage = (staffCount / maxMemberCount) * 100;
  const maxClassCount = 1000;
  const classPercentage = (classCount / maxClassCount) * 100;
  const maxDivisionCount = 1000;
  const divisionPercentage = (divisionCount / maxDivisionCount) * 100;
  const maxHomeWorkCount = 1000;
  const homeworkPercentange = (homeWorkCount / maxHomeWorkCount) * 100;
  const maxClassWorkCount = 1000;
  const classworkPercentage = (classworkCount / maxClassWorkCount) * 100;
  const maxNotificationCount = 1000;
  const notificationPercentage =
    (notificationCount / maxNotificationCount) * 100;

  return (
    <>
      {isTeacher ? (
        <div className="container items-center  m-auto ">
          <div className="flex flex-wrap pb-3 bg-white divide-y rounded-sm shadow-sm xl:divide-x xl:divide-y-0">
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-blue-200 rounded-full hover:bg-blue-300">
                      <SchoolOutlined className="items-center !w-8 !h-8 m-auto text-blue-500 hover:text-blue-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={studentCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Students
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-blue-500 rounded-md hover:bg-blue-600 over"
                      style={{ width: `${studentPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{studentPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-red-200 rounded-full hover:bg-red-300">
                      <House className="items-center !w-8 !h-8 m-auto text-red-500 hover:text-red-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={homeWorkCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Homework
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-red-500 rounded-md hover:bg-red-600 over"
                      style={{ width: `${homeworkPercentange.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{homeworkPercentange.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-yellow-200 rounded-full hover:bg-yellow-300">
                      <MeetingRoomOutlined className="items-center !w-8 !h-8 m-auto text-yellow-500 hover:text-yellow-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={classworkCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Classwork
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-yellow-500 rounded-md hover:bg-yellow-600 over"
                      style={{ width: `${classworkPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{classworkPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-green-200 rounded-full hover:bg-green-300">
                      <NotificationsActive className="items-center !w-8 !h-8 m-auto text-green-500 hover:text-green-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp
                        end={notificationCount}
                        duration={2.75}
                        delay={0}
                      />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Notices
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-green-500 rounded-md hover:bg-green-600 over"
                      style={{ width: `${notificationPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{notificationPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="container items-center  m-auto ">
          <div className="flex flex-wrap pb-3 bg-white divide-y rounded-sm shadow-sm xl:divide-x xl:divide-y-0">
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-blue-200 rounded-full hover:bg-blue-300">
                      <SchoolOutlined className="items-center !w-8 !h-8 m-auto text-blue-500 hover:text-blue-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={studentCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Students
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-blue-500 rounded-md hover:bg-blue-600 over"
                      style={{ width: `${studentPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{studentPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-red-200 rounded-full hover:bg-red-300">
                      <GroupOutlined className="items-center !w-8 !h-8 m-auto text-red-500 hover:text-red-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={staffCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Members
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-red-500 rounded-md hover:bg-red-600 over"
                      style={{ width: `${memberPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{memberPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-yellow-200 rounded-full hover:bg-yellow-300">
                      <MeetingRoomOutlined className="items-center !w-8 !h-8 m-auto text-yellow-500 hover:text-yellow-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={classCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Classes
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-yellow-500 rounded-md hover:bg-yellow-600 over"
                      style={{ width: `${classPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{classPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full p-2 xl:w-1/4 sm:!w-1/4">
              <div className="flex flex-col">
                <div className="flex flex-row items-center justify-between px-4 py-4">
                  <div className="flex mr-4">
                    <span className="items-center px-4 py-4 m-auto bg-green-200 rounded-full hover:bg-green-300">
                      <RoomPreferencesOutlined className="items-center !w-8 !h-8 m-auto text-green-500 hover:text-green-600" />
                    </span>
                  </div>
                  <div className="flex-1 pl-1">
                    <div className="text-xl font-medium text-gray-600">
                      <CountUp end={divisionCount} duration={2.75} delay={0} />
                    </div>
                    <div className="text-sm text-gray-400 sm:text-base">
                      Divisions
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-px">
                  <div className="w-full h-2 bg-gray-200 rounded-md hover:bg-gray-300 overflow-hidden">
                    <div
                      className="h-2 bg-green-500 rounded-md hover:bg-green-600 over"
                      style={{ width: `${divisionPercentage.toFixed(1)}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-row items-center justify-end w-full py-px text-base text-gray-400">
                    {/* <p className="flex">change</p> */}
                    <div className="flex items-center justify-between space-x-2">
                      <p>{divisionPercentage.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardCard;
