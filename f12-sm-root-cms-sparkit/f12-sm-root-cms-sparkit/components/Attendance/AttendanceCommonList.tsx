import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useEffect } from "react";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import { useDispatch, useSelector } from "react-redux";
import { changepage } from "@/redux/slice/attendance/attendanceListSlice";
import { AttendanceCommonListProps } from "@/interface/attendance/attendance";
import { fetchCommonAttendanceList } from "@/redux/slice/attendance/attendanceCommonListSlice";
import {
  CalendarMonth,
  DomainDisabled,
  HowToReg,
  MeetingRoom,
  PersonOff,
  PushPin,
} from "@mui/icons-material";

export default function AttendanceCommonList({
  session,
  classId,
  divisionId,
  fromDate,
  toDate,
  selectedMonth,
  className,
  divisionName,
}: AttendanceCommonListProps) {
  const rowsPerPage = 20;
  const dateObj = new Date(toDate);
  const dayOfMonth = dateObj.getDate();
  const attendance = useSelector(
    (state: any) => state.attendanceCommonStoreList.data
  );
  const { dataByStudent, studentNames, dates } =
    attendance && attendance.length > 0
      ? attendance[0]
      : { dataByStudent: {}, studentNames: [], dates: [] };
  const page = useSelector(
    (state: any) => state.attendanceCommonStoreList.page
  );
  const count = useSelector(
    (state: any) => state.attendanceCommonStoreList.count
  );
  const search = useSelector(
    (state: any) => state.attendanceCommonStoreList.search
  );
  const status = useSelector(
    (state: any) => state.attendanceCommonStoreList.status
  );
  const dispatch = useDispatch<any>();
  const loopDates: any = [];
  const currentDate = new Date();
  const dateOnly: any = dates.map((date: any) => new Date(date).getDate());
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  const year = currentDate.getFullYear();

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAttendanceList = () => {
    dispatch(
      fetchCommonAttendanceList({
        session,
        classId,
        divisionId,
        fromDate,
        toDate,
      })
    );
  };

  for (let index = 0; index < dayOfMonth; index++) {
    loopDates.push(index);
  }

  useEffect(() => {
    getAttendanceList();
  }, [search, page]);

  return (
    <div>
      <div className="flex py-1 pl-2 justify-between">
        <div className="flex pl-3">
          <div className="mr-5 flex items-center ml-5">
            <HowToReg className="text-green-600 !w-[15px] !h-[15px] " />{" "}
            <p className="ml-1 text-[12px]">: Present</p>
          </div>
          <div className="mr-5 flex items-center">
            <HowToReg className="text-yellow-500 !w-[15px] !h-[15px] " />{" "}
            <p className="ml-1 text-[12px]">: Late</p>
          </div>
          <div className="mr-5 flex items-center">
            <PersonOff className="text-red-600 !w-[15px] !h-[15px] " />{" "}
            <p className="ml-1 text-[12px]">: Absent</p>
          </div>
          <div className="mr-5 flex items-center">
            <DomainDisabled className="text-gray-400 !w-[15px] !h-[15px] " />{" "}
            <p className="ml-1 text-[12px]">: Not Taken</p>
          </div>
        </div>
        <div className="flex pr-3">
          <div className="mr-5 flex items-center">
            <Tooltip arrow title="Month">
              <CalendarMonth className="!w-[15px] !h-[15px]" />
            </Tooltip>

            <p className="ml-1 text-[12px]">: {selectedMonth}</p>
          </div>
          <div className="mr-5 flex items-center">
            <Tooltip arrow title="Class">
              <MeetingRoom className="!w-[15px] !h-[15px]" />
            </Tooltip>
            <p className="ml-1 text-[12px]">
              : {className} / {divisionName}
            </p>
          </div>
        </div>
      </div>
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell style={{ minWidth: "200px" }}>Student Name</TableCell>
              {dates &&
                dates.length > 0 &&
                loopDates.map((loopDate: any, index: number) => (
                  <TableCell key={index} className="customTableCell">
                    {!dateOnly.includes(loopDate + 1) ? (
                      <div className="text-[#efefef8a]">{index + 1}</div>
                    ) : (
                      <div className="!font-bold">{index + 1}</div>
                    )}
                  </TableCell>
                ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && studentNames && studentNames.length > 0 ? (
              studentNames.map((student: any) => (
                <TableRow key={student}>
                  <TableCell style={{ minWidth: "200px" }}>{student}</TableCell>
                  {dates &&
                    loopDates.length > 0 &&
                    loopDates.map((date: any, index: number) => {
                      const instandDate = date + 1;
                      const formattedDate = instandDate
                        .toString()
                        .padStart(2, "0");
                      const fullDate = `${year}-${month}-${formattedDate}`;
                      const studentData = dataByStudent[student][fullDate];
                      const isDateIncluded = dateOnly.includes(instandDate);

                      return (
                        <TableCell
                          key={`${student}-${formattedDate}`}
                          className="customTableCell relative"
                        >
                          {isDateIncluded && studentData ? (
                            <div>
                              {studentData.r && (
                                <Tooltip
                                  className="absolute top-0 right-0"
                                  arrow
                                  title={studentData.r}
                                >
                                  <PushPin className="text-green-600" />
                                </Tooltip>
                              )}
                              {studentData.ip ? (
                                <Tooltip
                                  arrow
                                  title={studentData.il ? "Late" : ""}
                                  className="cursor-pointer"
                                >
                                  <HowToReg
                                    className={
                                      studentData.il
                                        ? "text-yellow-500 font-bold"
                                        : "text-green-600 font-bold"
                                    }
                                  />
                                </Tooltip>
                              ) : (
                                <Tooltip
                                  arrow
                                  title="Absent"
                                  className="cursor-pointer"
                                >
                                  <PersonOff className="text-red-600" />
                                </Tooltip>
                              )}
                            </div>
                          ) : (
                            <div>
                              <Tooltip
                                arrow
                                title="Not Taken"
                                className="cursor-pointer"
                              >
                                <DomainDisabled className="text-gray-400" />
                              </Tooltip>
                            </div>
                          )}
                        </TableCell>
                      );
                    })}
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getAttendanceList}
                count={22}
                status={status}
                data={attendance}
              />
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination component="div"
        className={"tw-pagination"}
        count={count ?? 0}
        page={page ? page - 1 : 0}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[]}
      />
    </div>
  );
}
