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
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchClassWorkList,
  searchforlist,
} from "@/redux/slice/classWork/classWorkListSlice";
import { ClassWorkListProps } from "@/interface/classWork/classWork";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteClassWork from "@/network/api/authenticated/classWork/DeleteClassWork";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import {
  fetchClassWorkView,
  resetView,
} from "@/redux/slice/classWork/classWorkViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import { LimitWords } from "@/components/Utilities/LimitWords";
import ClassWorkForm from "./ClassWorkForm";
import ClassWorkView from "./ClassWorkView";
import { fetchStudentClassWorkList } from "@/redux/slice/classWork/classStudentWorkListSlice";
import { fetchClassStudentWorkView } from "@/redux/slice/classWork/classStudentWorkViewSlice";

export default function ClassWorkList({
  session,
  orgId,
  classId,
  studentId,
  divisionId,
}: ClassWorkListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const classWorkStudentData = useSelector(
    (state: any) => state.classWorkStudentStoreList.data
  );
  const classWorkData = useSelector(
    (state: any) => state.classWorkStoreList.data
  );
  const classWorkStudentPage = useSelector(
    (state: any) => state.classWorkStudentStoreList.page
  );
  const classWorkPage = useSelector(
    (state: any) => state.classWorkStoreList.page
  );
  const classWorkStudentCount = useSelector(
    (state: any) => state.classWorkStudentStoreList.count
  );
  const classWorkCount = useSelector(
    (state: any) => state.classWorkStoreList.count
  );
  const classWorkStudentSearch = useSelector(
    (state: any) => state.classWorkStudentStoreList.search
  );
  const classWorkSearch = useSelector(
    (state: any) => state.classWorkStoreList.search
  );
  const classWorkStudentStatus = useSelector(
    (state: any) => state.classWorkStudentStoreList.status
  );
  const classWorkStatus = useSelector(
    (state: any) => state.classWorkStoreList.status
  );

  const classWork = studentId ? classWorkStudentData : classWorkData;
  const page = studentId ? classWorkStudentPage : classWorkPage;
  const count = studentId ? classWorkStudentCount : classWorkCount;
  const search = studentId ? classWorkStudentSearch : classWorkSearch;
  const status = studentId ? classWorkStudentStatus : classWorkStatus;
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

  const openClassWork = (id: string) => {
    getClassWorkDetails(id);
    setModalState({
      title: "Class Work Details",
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

  const openClassWorkDetails = (id: string) => {
    getClassWorkDetails(id);
    setModalViewState({
      title: "Class Work Details",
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

  const deleteClassWork = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this class work?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteClassWorkProcess(id),
    });
  };

  const deleteClassWorkProcess = async (id: any) => {
    try {
      const posts = new DeleteClassWork(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getClassWorkList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the class work");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the class work");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getClassWorkList = () => {
    if (studentId) {
      dispatch(
        fetchStudentClassWorkList({ session, orgId, studentId, divisionId })
      );
    } else {
      dispatch(fetchClassWorkList({ session, orgId, classId, divisionId }));
    }
  };

  const getClassWorkDetails = (id: string) => {
    if (studentId) {
      dispatch(fetchClassStudentWorkView({ session, id }));
    } else {
      dispatch(fetchClassWorkView({ session, id }));
    }
  };

  useEffect(() => {
    getClassWorkList();
  }, [search, page]);

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Class Work List</p>
          {!studentId && (
            <Tooltip title="Add" arrow>
              <AddIcon
                className="tw-mini-header-button"
                onClick={() => openClassWork("")}
              />
            </Tooltip>
          )}
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell style={{ minWidth: "170px" }}>Title</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell style={{ minWidth: "130px" }}>
                  Created Date
                </TableCell>
                {studentId && <TableCell>Completed</TableCell>}
                {/* {!studentId && <TableCell align={"center"}>Status</TableCell>} */}
                <TableCell style={{ minWidth: "130px" }} align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getClassWorkList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && classWork.length > 0 ? (
                classWork.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{LimitWords(row.title, 4) ?? "--"}</TableCell>
                    <TableCell>{row.subject ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    {studentId && (
                      <TableCell>
                        <p
                          className={`${
                            row?.isCompleted
                              ? "active-status"
                              : "pending-status"
                          }`}
                        >
                          {row.isCompleted ? "Completed" : "Pending"}
                        </p>
                      </TableCell>
                    )}
                    {/* {!studentId && (
                      <TableCell align={"center"}>
                        <p
                          className={`${
                            row?.status ? "active-status" : "rejected-status"
                          }`}
                        >
                          {row.status ? "Active" : "Inactive"}
                        </p>
                      </TableCell>
                    )} */}
                    <TableCell align={"center"} width={200}>
                      {/* <Tooltip arrow title="Edit ClassWork">
                        <Link href={""} onClick={() => openClassWork(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip> */}
                      <Tooltip arrow title="View Class Work">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openClassWorkDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      {!studentId && (
                        <Tooltip arrow title="Delete Class Work">
                          <div
                            className={"cursor-pointer inline"}
                            onClick={() => deleteClassWork(row.id)}
                          >
                            <DeleteOutlined
                              className={`tw-delete-button`}
                              color={"secondary"}
                            />
                          </div>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getClassWorkList}
                  count={7}
                  status={status}
                  data={classWork}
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

        <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={`${modalState?.id ? "Update" : "Create"} Class Work`}
          width={"sm"}
          modalBody={
            <ClassWorkForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              classWorkId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getClassWorkList}
              session={session}
            />
          }
        />
        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Class Work Details"}
          modalBody={<ClassWorkView studentId={studentId} />}
        />
      </div>
    </>
  );
}
