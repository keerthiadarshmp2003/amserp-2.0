import {
  Autorenew,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
  Refresh,
  Visibility,
} from "@mui/icons-material";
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
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import {
  StudentDivisionListProps,
  StudentListProps,
} from "@/interface/student/student";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteStudent from "@/network/api/authenticated/student/DeleteStudent";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import {
  fetchStudentView,
  resetView,
} from "@/redux/slice/student/studentViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import StudentView from "./StudentView";
// import StudentForm from "./StudentForm";
// import StudentView from "./StudentView";

export default function StudentList({
  session,
  orgId,
  classId,
  divisionId,
  isTeacher,
}: StudentDivisionListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const student = useSelector((state: any) => state.studentStoreList.data);
  const page = useSelector((state: any) => state.studentStoreList.page);
  const count = useSelector((state: any) => state.studentStoreList.count);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const status = useSelector((state: any) => state.studentStoreList.status);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });
  const [modalViewState, setModalViewState] = useState({
    isOpen: false,
    title: "",
    id: "",
  });
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const openStudent = (id: string) => {
    getStudentDetails(id);
    setModalState({
      title: "Student Details",
      isOpen: true,
      id: id,
    });
  };

  const handleClose = () => {
    dispatch(resetView());
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const openStudentDetails = (id: string) => {
    getStudentDetails(id);
    setModalViewState({
      title: "Student Details",
      isOpen: true,
      id: id,
    });
  };

  const handleViewClose = () => {
    dispatch(resetView());
    setModalViewState({
      isOpen: false,
      title: "",
      id: "",
    });
  };

  const deleteStudent = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this student?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteStudentProcess(id),
    });
  };

  const deleteStudentProcess = async (id: any) => {
    try {
      const posts = new DeleteStudent(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getStudentList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the student");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the student");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: classId ?? "",
        divisionId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getStudentDetails = (id: string) => {
    dispatch(fetchStudentView({ session, id, type: "activity" }));
  };

  useEffect(() => {
    getStudentList();
  }, [search, page]);

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Student List</p>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Adm. No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Guardian</TableCell>
                <TableCell>Phone Number</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getStudentList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && student.length > 0 ? (
                student.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.admission ?? "--"}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.guardian ?? "--"}</TableCell>
                    <TableCell>{row.guardianPhoneNumber ?? "--"}</TableCell>
                    <TableCell align={"center"}>
                      {/* <Tooltip arrow title="Edit Student">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openStudent(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </div>
                      </Tooltip> */}
                      <Tooltip arrow title="View Student">
                        <div
                          className={"cursor-pointer inline -ml-5"}
                          onClick={() => openStudentDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      {/* <Tooltip arrow title="Delete Student">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteStudent(row.id)}
                        >
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </div>
                      </Tooltip> */}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getStudentList}
                  count={7}
                  status={status}
                  data={student}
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
          open={deleteModalState.isOpenDelete}
          modalTitle={deleteModalState.titleDelete}
          modalBody={deleteModalState.body}
          width={"xs"}
          okText={deleteModalState.btnTxt}
          closeText={deleteModalState.cancelTxt}
          handleClose={() =>
            setDeleteModalState({ ...deleteModalState, isOpenDelete: false })
          }
          handleOK={() => deleteModalState.handleSubmit()}
        />
        {/* <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={`${modalState?.id ? "Update" : "Create"} Student`}
          width={"xs"}
          modalBody={
            <StudentForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              studentId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getStudentList}
              session={session}
            />
          }
        />
      */}
        <RemoteModal
          open={modalViewState.isOpen}
          width={"md"}
          handleClose={handleViewClose}
          modalTitle={"Student Details"}
          modalBody={
            <StudentView
              classId={classId}
              divisionId={divisionId}
              orgId={orgId}
              isTeacher={isTeacher}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
