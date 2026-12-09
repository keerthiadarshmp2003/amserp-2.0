import {
  Autorenew,
  DeleteOutlined,
  Diversity1,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import {
  Button,
  CircularProgress,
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
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import GroupsIcon from "@mui/icons-material/Groups";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchStaffList,
  searchforlist,
} from "@/redux/slice/staff/staffListSlice";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import TeacherView from "./TeacherView";
import TeacherForm from "./TeacherForm";
import { fetchStaffView, resetView } from "@/redux/slice/staff/staffViewSlice";
import Link from "next/link";
import DeleteTeacher from "@/network/api/authenticated/staff/DeleteStaff";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { StaffFormProps, StaffListProps } from "@/interface/staff/staff";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import StaffView from "../Staff/StaffView";

export default function TeacherList({ orgId, session }: StaffListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const teacher = useSelector((state: any) => state.staffStoreList.data);
  const page = useSelector((state: any) => state.staffStoreList.page);
  const count = useSelector((state: any) => state.staffStoreList.count);
  const search = useSelector((state: any) => state.staffStoreList.search);
  const status = useSelector((state: any) => state.staffStoreList.status);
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

  const openTeacher = (userId: string, id: string) => {
    getTeacherDetails(userId, id);
    setModalState({
      title: "Teacher Details",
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

  const openTeacherDetails = (userId: string, id: string) => {
    getTeacherDetails(userId, id);
    setModalViewState({
      title: "Teacher Details",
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

  const deleteTeacher = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this teacher?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteTeacherProcess(id),
    });
  };

  const deleteTeacherProcess = async (id: any) => {
    try {
      const posts = new DeleteTeacher(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getTeacherList();
        toast.success("Successfully deleted !");
        handleViewClose();
      } else {
        toast.error("Unable to delete the member");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the member");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getTeacherList = () => {
    if (!session?.accessToken) return;
    dispatch(fetchStaffList({ session, orgId, role: "TEACHER", t: "teacher" }));
  };

  const getTeacherDetails = (userId: string, id: string) => {
    dispatch(fetchStaffView({ session, userId, id }));
  };

  useEffect(() => {
    if (session?.accessToken) {
      getTeacherList();
    }
  }, [search, page, session?.accessToken]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openTeacher("", "")}
        Icon={Diversity1}
        isButton={true}
        title="Teachers"
        buttonTitle="Add"
        searchTitle="Teacher"
        // handleRefresh={getTeacherList}
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Names</TableCell>
                <TableCell>Mobile No.</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getTeacherList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && teacher.length > 0 ? (
                teacher.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.mobile ?? "--"}</TableCell>
                    <TableCell align={"center"}>
                      <p
                        className={
                          row?.status === "ACTIVE"
                            ? "active-status"
                            : "rejected-status"
                        }
                      >
                        {row?.status === "ACTIVE" ? "Active" : "Inactive"}
                      </p>
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Teacher">
                        <Link
                          href={""}
                          onClick={() => openTeacher(row.userId, row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View Teacher">
                        <Link
                          href={""}
                          onClick={() => openTeacherDetails(row.userId, row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="Delete Teacher">
                        <Link href={""} onClick={() => deleteTeacher(row.id)}>
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </Link>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getTeacherList}
                  count={6}
                  status={status}
                  data={teacher}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Teacher`}
          width={"sm"}
          modalBody={
            <TeacherForm
              session={session}
              orgId={orgId}
              teacherId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getTeacherList}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Teacher Details"}
          modalBody={
            <StaffView
              session={session}
              handleApi={(userId: string, id: string) =>
                getTeacherDetails(userId, id)
              }
              deleteStaff={(id: string) => deleteTeacher(id)}
            />
          }
        />
      </div>

      <ToastContainer
        position="bottom-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}
