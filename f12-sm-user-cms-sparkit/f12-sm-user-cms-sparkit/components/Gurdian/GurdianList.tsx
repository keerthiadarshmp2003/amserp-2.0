import {
  Autorenew,
  DeleteOutlined,
  FamilyRestroom,
  Visibility,
} from "@mui/icons-material";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useEffect, useLayoutEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchStaffList,
  searchforlist,
} from "@/redux/slice/staff/staffListSlice";
import { GurdianListProps } from "@/interface/gurdian/gurdian";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import GurdianView from "./GurdianView";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import Link from "next/link";
import { fetchStaffView } from "@/redux/slice/staff/staffViewSlice";
import DeleteStaff from "@/network/api/authenticated/staff/DeleteStaff";
import StaffView from "../Staff/StaffView";

export default function GurdianList({
  orgId,
  session,
  studentList,
  fetchStudentList,
  changestudentpage,
  count: studentCount,
  page: studentPage,
}: GurdianListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const gurdian = useSelector((state: any) => state.staffStoreList.data);
  const page = useSelector((state: any) => state.staffStoreList.page);
  const count = useSelector((state: any) => state.staffStoreList.count);
  const search = useSelector((state: any) => state.staffStoreList.search);
  const status = useSelector((state: any) => state.staffStoreList.status);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    data: [],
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

  const openGurdian = async (data: any) => {
    getGuardianDetails(data?.userId, data?.id);
    setModalState({
      title: "Gurdian Details",
      isOpen: true,
      data: data,
    });
  };

  const handleClose = async () => {
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const openGurdianDetails = async (userId: string, id: string) => {
    getGuardianDetails(userId, id);
    setModalViewState({
      title: "Gurdian Details",
      isOpen: true,
      id: id,
    });
  };

  const handleViewClose = async () => {
    setModalViewState({
      isOpen: false,
      title: "",
      id: "",
    });
  };

  const deleteGurdian = async (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this gurdian?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteStaffProcess(id),
    });
  };

  const deleteStaffProcess = async (id: any) => {
    try {
      const posts = new DeleteStaff(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getGurdianList();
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

  const getGurdianList = () => {
    if (!session?.accessToken) return;
    dispatch(fetchStaffList({ session, orgId, role: "PARENT", t: "parent" }));
  };
  const getGuardianDetails = (userId: string, id: string) => {
    dispatch(fetchStaffView({ session, userId, id }));
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: "",
        divisionId: "",
        gurdianId: userId,
      })
    );
  };

  useLayoutEffect(() => {
    if (session?.accessToken) {
      getGurdianList();
    }
  }, [search, page, session?.accessToken]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openGurdian("")}
        Icon={FamilyRestroom}
        isButton={false}
        // handleRefresh={getGurdianList}
        title="Gurdians"
        buttonTitle="Add"
        searchTitle="Gurdian"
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
                    onClick={getGurdianList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && gurdian.length > 0 ? (
                gurdian.map((row: any, index: number) => (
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
                      <Tooltip arrow title="View Guardian">
                        <Link
                          href={""}
                          onClick={() =>
                            openGurdianDetails(row?.userId, row.id)
                          }
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="Delete Guardian">
                        <Link href={""} onClick={() => deleteGurdian(row.id)}>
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
                  handleApi={getGurdianList}
                  count={6}
                  status={status}
                  data={gurdian}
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
          modalTitle={`${modalState.data.id ? "Update" : "Create"} Gurdian`}
          width={"sm"}
          modalBody={
            <GurdianForm
              orgId={orgId}
              data={[]}
              gurdianId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getGurdianList}
            />
          }
        /> */}

        <RemoteModal
          open={modalViewState.isOpen}
          width={"md"}
          handleClose={handleViewClose}
          modalTitle={"Gurdian Details"}
          modalBody={
            <StaffView
              session={session}
              changepage={(newPage: number) => changestudentpage(newPage)}
              studentList={studentList}
              handleApi={(userId: string, id: string) =>
                getGuardianDetails(userId, id)
              }
              deleteStaff={(id: string) => deleteGurdian(id)}
              count={studentCount}
              page={studentPage}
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
