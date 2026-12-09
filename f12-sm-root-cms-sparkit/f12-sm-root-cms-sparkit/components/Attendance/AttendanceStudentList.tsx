import {
  Button,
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
import Link from "next/link";
import React, { useEffect, useState } from "react";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchAttendanceList,
} from "@/redux/slice/attendance/attendanceListSlice";
import { AttendanceListProps } from "@/interface/attendance/attendance";
import {
  AccessTime,
  Autorenew,
  BorderColor,
  CalendarMonth,
  Check,
  Clear,
  FactCheck,
  HistoryEdu,
  MeetingRoom,
} from "@mui/icons-material";
import RemoteModal from "../RemoteService/RemoteModal";
import AttendanceUpdate from "./AttendanceUpdate";
import { toast } from "react-toastify";
import MarkAttendance from "@/network/api/authenticated/Attendance/MarkAttendance";
import { DeleteModal } from "@/interface/modal";

export default function AttendanceStudentList({
  session,
  classId,
  divisionId,
  date,
  className,
  divisionName,
  handleApplyFilter,
}: AttendanceListProps) {
  const rowsPerPage = 20;
  const attendance = useSelector(
    (state: any) => state.attendanceStoreList.data
  );
  const page = useSelector((state: any) => state.attendanceStoreList.page);
  const count = useSelector((state: any) => state.attendanceStoreList.count);
  const isAdded = useSelector(
    (state: any) => state.attendanceStoreList.isAdded
  );
  const search = useSelector((state: any) => state.attendanceStoreList.search);
  const status = useSelector((state: any) => state.attendanceStoreList.status);
  const dispatch = useDispatch<any>();
  const attendanceData = attendance;
  const [updateModalState, setUpdateModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const [modalState, setModalState] = useState({
    isOpen: false,
    title: "",
    id: "",
    late: false,
    present: false,
    reMark: "",
  });

  const [reMarkModalState, setReMarkModalState] = useState({
    isOpen: false,
    reMark: "",
  });

  const openUpdateAttendance = (
    id: string,
    late: boolean,
    present: boolean,
    reMark: string
  ) => {
    setModalState({
      title: "Update Attendance",
      isOpen: true,
      id: id,
      late: late,
      present: present,
      reMark: reMark,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      id: "",
      late: false,
      present: false,
      reMark: "",
    });
  };

  const updateStatus = (id: any) => {
    setUpdateModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to mark attendance?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => onStatusChange(),
    });
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAttendanceList = () => {
    dispatch(fetchAttendanceList({ session, classId, divisionId, date }));
  };

  const onStatusChange = async () => {
    try {
      let createRoute = new MarkAttendance();
      createRoute.input(classId, divisionId, date, attendanceData);
      let res = await createRoute.fetch(session);
      if (res.success) {
        toast.success("Attendance marked successfully");
        getAttendanceList();
        setUpdateModalState({ ...updateModalState, isOpenDelete: false });
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  };

  useEffect(() => {
    getAttendanceList();
  }, [search, page]);

  console.log(attendanceData);

  return (
    <div>
      <div className="flex py-1  justify-end">
        <div className="flex pr-3">
          <div className="mr-2 flex items-center p-3">
            <Tooltip arrow title="Month">
              <CalendarMonth className="!w-[15px] !h-[15px]" />
            </Tooltip>

            <p className="ml-1 text-[12px]">: {date}</p>
          </div>
          <div className="mr-2 flex items-center p-3">
            <Tooltip arrow title="Class">
              <MeetingRoom className="!w-[15px] !h-[15px]" />
            </Tooltip>
            <p className="ml-1 text-[12px]">
              : {className} / {divisionName}
            </p>
          </div>
          {status !== "loading" && attendance.length > 0 && !isAdded && (
            <div className="mr-2">
              <Button
                sx={{
                  textTransform: "none",
                }}
                onClick={updateStatus}
                color="primary"
                className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3  shadow-sm"
              >
                <FactCheck className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
                Mark Attendance
              </Button>
            </div>
          )}
        </div>
      </div>
      <TableContainer key={attendanceData.length}>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Adm. No.</TableCell>
              <TableCell>Student Name</TableCell>
              <TableCell>Guardian / Mobile</TableCell>
              <TableCell align={"center"}>Attendance</TableCell>
              <TableCell align={"center"}>Late</TableCell>
              <TableCell align={"center"}>Remark</TableCell>
              <TableCell style={{ minWidth: 190 }} align={"center"}>
                <Autorenew
                  className={`ml-1 cursor-pointer !w-[15px] !relative !h-[15px] ${
                    attendance.length === 0 && isAdded && "left-[15%]"
                  } `}
                  onClick={getAttendanceList}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && attendance.length > 0 ? (
              attendanceData.length > 0 &&
              attendanceData?.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.rn ?? "--"}</TableCell>
                  <TableCell>{row.n ?? "--"}</TableCell>
                  <TableCell>
                    {row.gn ?? "--"} / {row.gm ?? "--"}
                  </TableCell>
                  <TableCell align={"center"}>
                    {row.ip ? (
                      <Tooltip
                        arrow
                        title={isAdded ? "Present" : "Not registered"}
                      >
                        <Link href={""}>
                          <Check
                            className={`${
                              isAdded ? "text-green-600" : "text-gray-600"
                            }`}
                          />
                        </Link>
                      </Tooltip>
                    ) : (
                      <Tooltip arrow title="Absent">
                        <Link href={""}>
                          <Clear className={`text-red-600`} />
                        </Link>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell align={"center"}>
                    {row.il ? (
                      <Tooltip arrow title="Late">
                        <Link href={""}>
                          <AccessTime className={`text-yellow-500`} />
                        </Link>
                      </Tooltip>
                    ) : (
                      <Tooltip arrow title="Not late">
                        <Link href={""}>
                          <AccessTime className={`text-gray-600`} />
                        </Link>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell align={"center"}>
                    {row.r ? (
                      <Tooltip
                        arrow
                        title="Remark"
                        onClick={() => {
                          setReMarkModalState({ isOpen: true, reMark: row.r });
                        }}
                      >
                        <Link href={""}>
                          <HistoryEdu className={`text-red-500`} />
                        </Link>
                      </Tooltip>
                    ) : (
                      <Tooltip arrow title="Remark not available">
                        <Link href={""}>
                          <HistoryEdu className={`text-gray-600`} />
                        </Link>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell align={"center"}>
                    <Tooltip arrow title=" Update Attendance">
                      <Button
                        sx={{
                          textTransform: "none",
                        }}
                        onClick={() => {
                          isAdded &&
                            openUpdateAttendance(row.id, row.il, row.ip, row.r);
                        }}
                        color="primary"
                        className={`bg-gradient-to-r ${
                          isAdded
                            ? "from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                            : "!bg-gray-400 cursor-not-allowed"
                        } !text-white p-1  shadow-sm`}
                      >
                        <BorderColor className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110" />{" "}
                      </Button>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getAttendanceList}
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

      <RemoteModal
        open={updateModalState.isOpenDelete}
        modalTitle={updateModalState.titleDelete}
        modalBody={updateModalState.body}
        width={"xs"}
        okText={updateModalState.btnTxt}
        closeText={updateModalState.cancelTxt}
        handleClose={() =>
          setUpdateModalState({ ...updateModalState, isOpenDelete: false })
        }
        handleOK={() => updateModalState.handleSubmit()}
      />

      <RemoteModal
        open={modalState.isOpen}
        width={"xs"}
        handleClose={handleClose}
        modalTitle={"Update Attendance"}
        modalBody={
          <AttendanceUpdate
            handleClose={handleClose}
            handleApi={getAttendanceList}
            id={modalState.id}
            present={modalState.present}
            rMark={modalState.reMark}
            late={modalState.late}
            session={session}
          />
        }
      />
      <RemoteModal
        open={reMarkModalState.isOpen}
        width={"xs"}
        id={"remark_message"}
        handleClose={() => {
          setReMarkModalState({ isOpen: false, reMark: "" });
        }}
        modalTitle={"Remark"}
        modalBody={<p className="m-5">Message: {reMarkModalState.reMark}</p>}
      />
    </div>
  );
}
