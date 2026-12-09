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
  fetchHomeWorkList,
  searchforlist,
} from "@/redux/slice/homeWork/homeWorkListSlice";
import { HomeWorkListProps } from "@/interface/homeWork/homeWork";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteHomeWork from "@/network/api/authenticated/homeWork/DeleteHomeWork";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import {
  fetchHomeWorkView,
  resetView,
} from "@/redux/slice/homeWork/homeWorkViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import { LimitWords } from "@/components/Utilities/LimitWords";
import HomeWorkForm from "./HomeWorkForm";
import HomeWorkView from "./HomeWorkView";
import { fetchHomeStudentWorkList } from "@/redux/slice/homeWork/homeWorkStudentListSlice";
import { fetchStudentHomeWorkView } from "@/redux/slice/homeWork/homeWorkStudentViewSlice";

export default function HomeWorkList({
  session,
  orgId,
  classId,
  studentId,
  divisionId,
}: HomeWorkListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const homeWorkStudentData = useSelector(
    (state: any) => state.homeWorkStudentStoreList.data
  );
  const homeWorkData = useSelector(
    (state: any) => state.homeWorkStoreList.data
  );
  const homeWorkStudentPage = useSelector(
    (state: any) => state.homeWorkStudentStoreList.page
  );
  const homeWorkPage = useSelector(
    (state: any) => state.homeWorkStoreList.page
  );
  const homeWorkStudentCount = useSelector(
    (state: any) => state.homeWorkStudentStoreList.count
  );
  const homeWorkCount = useSelector(
    (state: any) => state.homeWorkStoreList.count
  );
  const homeWorkStudentSearch = useSelector(
    (state: any) => state.homeWorkStudentStoreList.search
  );
  const homeWorkSearch = useSelector(
    (state: any) => state.homeWorkStoreList.search
  );
  const homeWorkStudentStatus = useSelector(
    (state: any) => state.homeWorkStudentStoreList.status
  );
  const homeWorkStatus = useSelector(
    (state: any) => state.homeWorkStoreList.status
  );

  const homeWork = studentId ? homeWorkStudentData : homeWorkData;
  const page = studentId ? homeWorkStudentPage : homeWorkPage;
  const count = studentId ? homeWorkStudentCount : homeWorkCount;
  const search = studentId ? homeWorkStudentSearch : homeWorkSearch;
  const status = studentId ? homeWorkStudentStatus : homeWorkStatus;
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

  const openHomeWork = (id: string) => {
    getHomeWorkDetails(id);
    setModalState({
      title: "HomeWork Details",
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

  const openHomeWorkDetails = (id: string) => {
    getHomeWorkDetails(id);
    setModalViewState({
      title: "Home Work Details",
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

  const deleteHomeWork = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this class work?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteHomeWorkProcess(id),
    });
  };

  const deleteHomeWorkProcess = async (id: any) => {
    try {
      const posts = new DeleteHomeWork(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getHomeWorkList();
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

  const getHomeWorkList = () => {
    if (studentId) {
      dispatch(
        fetchHomeStudentWorkList({ session, orgId, studentId, divisionId })
      );
    } else {
      dispatch(fetchHomeWorkList({ session, orgId, classId, divisionId }));
    }
  };

  const getHomeWorkDetails = (id: string) => {
    if (studentId) {
      dispatch(fetchStudentHomeWorkView({ session, id }));
    } else {
      dispatch(fetchHomeWorkView({ session, id }));
    }
  };

  useEffect(() => {
    getHomeWorkList();
  }, [search, page]);

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Home Work List</p>
          {!studentId && (
            <Tooltip title="Add" arrow>
              <AddIcon
                className="tw-mini-header-button"
                onClick={() => openHomeWork("")}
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
                <TableCell style={{ minWidth: "130px" }}>Due Date</TableCell>
                {studentId && <TableCell>Completed</TableCell>}
                {/* {!studentId && <TableCell align={"center"}>Status</TableCell>} */}
                <TableCell style={{ minWidth: "130px" }} align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getHomeWorkList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && homeWork && homeWork.length > 0 ? (
                homeWork.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{LimitWords(row.title, 2) ?? "--"}</TableCell>
                    <TableCell>{row.subject ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>
                      {moment(row?.dueDate).format("DD-MM-YYYY") ?? "--"}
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
                      {/* <Tooltip arrow title="Edit HomeWork">
                        <Link href={""} onClick={() => openHomeWork(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip> */}
                      <Tooltip arrow title="View Home Work">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openHomeWorkDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      {!studentId && (
                        <Tooltip arrow title="Delete Home Work">
                          <div
                            className={"cursor-pointer inline"}
                            onClick={() => deleteHomeWork(row.id)}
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
                  handleApi={getHomeWorkList}
                  count={8}
                  status={status}
                  data={homeWork}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Home Work`}
          width={"sm"}
          modalBody={
            <HomeWorkForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              homeWorkId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getHomeWorkList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Home Work Details"}
          modalBody={<HomeWorkView studentId={studentId} />}
        />
      </div>
    </>
  );
}
