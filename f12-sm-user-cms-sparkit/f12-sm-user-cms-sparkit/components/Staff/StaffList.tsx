import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import {
  Button,
  CircularProgress,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import React, { useEffect, useLayoutEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import GroupsIcon from "@mui/icons-material/Groups";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchStaffList,
  searchforlist,
} from "@/redux/slice/staff/staffListSlice";
import { StaffListProps } from "@/interface/staff/staff";
import "react-toastify/dist/ReactToastify.css";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import StaffView from "./StaffView";
import StaffForm from "./StaffForm";
import { fetchStaffView, resetView } from "@/redux/slice/staff/staffViewSlice";
import Link from "next/link";
import DeleteStaff from "@/network/api/authenticated/staff/DeleteStaff";
import { ToastContainer, toast } from "react-toastify";
import RemoteLoading from "../RemoteService/RemoteLoading";
import capitalizeFirstLetter from "../Utilities/CapitalizeFirstLetter";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";

export default function StaffList({ orgId, session }: StaffListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const staff = useSelector((state: any) => state.staffStoreList.data);
  const page = useSelector((state: any) => state.staffStoreList.page);
  const count = useSelector((state: any) => state.staffStoreList.count);
  const search = useSelector((state: any) => state.staffStoreList.search);
  const status = useSelector((state: any) => state.staffStoreList.status);
  const [role, setRole] = useState("");
  const [isFilter, setIsFilter] = useState(false);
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

  const openStaff = (userId: string, id: string) => {
    getStaffDetails(userId, id);
    setModalState({
      title: "Staff Details",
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

  const openStaffDetails = (userId: string, id: string) => {
    getStaffDetails(userId, id);
    setModalViewState({
      title: "Staff Details",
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

  const deleteStaff = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this staff?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteStaffProcess(id),
    });
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getStaffList();
  };

  const deleteStaffProcess = async (id: any) => {
    try {
      const posts = new DeleteStaff(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getStaffList();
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

  const getStaffList = () => {
    if (!session?.accessToken) return;
    dispatch(fetchStaffList({ session, orgId, role: role, t: "staff" }));
  };

  const getStaffDetails = (userId: string, id: string) => {
    dispatch(fetchStaffView({ session, userId, id }));
  };

  useLayoutEffect(() => {
    if (session?.accessToken) {
      getStaffList();
    }
  }, [search, page, session?.accessToken]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openStaff("", "")}
        Icon={GroupsIcon}
        isButton={true}
        // handleRefresh={getStaffList}
        title="Staffs"
        buttonTitle="Add"
        searchTitle="Staff"
        filter={isFilter}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            <TextField
              name="role"
              variant="outlined"
              select
              label="Role"
              value={role ?? ""}
              onChange={(e: any) => setRole(e.target.value)}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Staff</em>
              </MenuItem>
              <MenuItem value="ADMIN">Administrator</MenuItem>
              <MenuItem value="OFFICE_STAFF">Office Staff</MenuItem>
            </TextField>
          </>
        }
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Mobile No.</TableCell>
                <TableCell>Role</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getStaffList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && staff.length > 0 ? (
                staff.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.mobile ?? "--"}</TableCell>
                    <TableCell>
                      {capitalizeFirstLetter(row.role?.toString()) ===
                      "Office_staff"
                        ? "Office staff"
                        : capitalizeFirstLetter(row.role?.toString()) ?? "--"}
                    </TableCell>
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
                      <Tooltip arrow title="Edit Staff">
                        <Link
                          href={""} //{`/staff/form/${row.id}`}
                          onClick={() => openStaff(row.userId, row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View Staff">
                        <Link
                          href={""} //{`/staff/${row.id}`}
                          onClick={() => openStaffDetails(row.userId, row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="Delete Staff">
                        <Link href={""} onClick={() => deleteStaff(row.id)}>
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
                  handleApi={getStaffList}
                  count={6}
                  status={status}
                  data={staff}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Staff`}
          width={"sm"}
          modalBody={
            <StaffForm
              orgId={orgId}
              staffId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getStaffList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Staff Details"}
          modalBody={
            <StaffView
              session={session}
              handleApi={(userId: string, id: string) =>
                getStaffDetails(userId, id)
              }
              deleteStaff={(id: string) => deleteStaff(id)}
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
