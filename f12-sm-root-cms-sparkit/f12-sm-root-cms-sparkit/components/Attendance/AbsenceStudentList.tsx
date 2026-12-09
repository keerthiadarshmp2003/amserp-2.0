import {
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
import { AttendanceListProps } from "@/interface/attendance/attendance";
import { Autorenew, CalendarMonth, MeetingRoom } from "@mui/icons-material";
import { fetchAbsenceList } from "@/redux/slice/attendance/attendanceAbsenceListSlice";

export default function AbsenceStudentList({
  session,
  classId,
  divisionId,
  date,
  className,
  divisionName,
}: AttendanceListProps) {
  const rowsPerPage = 20;
  const attendance = useSelector(
    (state: any) => state.attendanceAbsenceStoreList.data
  );
  const page = useSelector(
    (state: any) => state.attendanceAbsenceStoreList.page
  );
  const count = useSelector(
    (state: any) => state.attendanceAbsenceStoreList.count
  );
  const search = useSelector(
    (state: any) => state.attendanceAbsenceStoreList.search
  );
  const status = useSelector(
    (state: any) => state.attendanceAbsenceStoreList.status
  );
  const dispatch = useDispatch<any>();

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAbsenceList = () => {
    dispatch(fetchAbsenceList({ session, classId, divisionId, date }));
  };

  useEffect(() => {
    getAbsenceList();
  }, [search, page]);

  return (
    <div>
      <div className="flex py-1 pl-2 justify-end">
        <div className="flex pr-3">
          <div className="mr-5 flex items-center">
            <Tooltip arrow title="Month">
              <CalendarMonth className="!w-[15px] !h-[15px]" />
            </Tooltip>

            <p className="ml-1 text-[12px]">: {date}</p>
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
              <TableCell>S.No</TableCell>
              <TableCell>Adm. No.</TableCell>
              <TableCell>Student Name</TableCell>
              <TableCell>Guardian</TableCell>
              <TableCell>
                Mobile No.
                <Autorenew
                  className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                  onClick={getAbsenceList}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && attendance.length > 0 ? (
              attendance?.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.rn ?? "--"}</TableCell>
                  <TableCell>{row.n ?? "--"}</TableCell>
                  <TableCell>{row.gn ?? "--"}</TableCell>
                  <TableCell>{row.gm ?? "--"}</TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getAbsenceList}
                count={9}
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
