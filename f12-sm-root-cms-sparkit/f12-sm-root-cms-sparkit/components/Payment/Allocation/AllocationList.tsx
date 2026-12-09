import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  Lan,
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
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchAllocationList,
  searchforlist,
} from "@/redux/slice/allocation/allocationListSlice";
import { AllocationListProps } from "@/interface/allocation/allocation";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteAllocation from "@/network/api/authenticated/allocation/DeleteAllocation";
import { toast } from "react-toastify";
import moment from "moment";
import AllocationForm from "./AllocationForm";
import AllocationView from "./AllocationView";
import {
  fetchAllocationView,
  resetView,
} from "@/redux/slice/allocation/allocationViewSlice";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import LimitLetter from "@/components/Utilities/LimitLetter";

export default function AllocationList({
  orgId,
  session,
}: AllocationListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const allocation = useSelector(
    (state: any) => state.allocationStoreList.data
  );
  const page = useSelector((state: any) => state.allocationStoreList.page);
  const count = useSelector((state: any) => state.allocationStoreList.count);
  const search = useSelector((state: any) => state.allocationStoreList.search);
  const status = useSelector((state: any) => state.allocationStoreList.status);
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

  const openAllocation = (id: string) => {
    getAllocationDetails(id);
    setModalState({
      title: "Allocation Details",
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

  const openAllocationDetails = (id: string) => {
    getAllocationDetails(id);
    setModalViewState({
      title: "Allocation Details",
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

  const deleteAllocation = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this allocation?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteAllocationProcess(id),
    });
  };

  const deleteAllocationProcess = async (id: any) => {
    try {
      const posts = new DeleteAllocation(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getAllocationList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the allocation");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the allocation");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAllocationList = () => {
    dispatch(fetchAllocationList({ session, orgId }));
  };

  const getAllocationDetails = (id: string) => {
    dispatch(fetchAllocationView({ session, id }));
  };

  useEffect(() => {
    getAllocationList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openAllocation("")}
        Icon={Lan}
        isButton={true}
        // handleRefresh={getAllocationList}
        title="Allocations"
        buttonTitle="Allocate"
        searchTitle=""
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Subcategory</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell style={{ minWidth: 150 }}>Fee For</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Student</TableCell>
                <TableCell style={{ minWidth: 150 }}>Created Date</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getAllocationList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && allocation.length > 0 ? (
                allocation.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.feeCategory ?? "--"}</TableCell>
                    <TableCell>{row.feeSubcategory ?? "--"}</TableCell>
                    <TableCell>{row.amount ?? "--"}</TableCell>
                    <TableCell>{LimitLetter(row.feeFor, 10) ?? "--"}</TableCell>
                    <TableCell>
                      {row.class
                        ? `${row?.class} / ${LimitLetter(row.division, 5)}`
                        : "All"}
                    </TableCell>
                    <TableCell>{row.student ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY")}
                    </TableCell>
                    <TableCell align={"center"}>
                      {/* <Tooltip arrow title="Edit Allocation">
                        <Link href={""} onClick={() => openAllocation(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      */}
                      {/* <Tooltip arrow title="View Allocation">
                        <Link
                          href={""}
                          onClick={() => openAllocationDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip> */}
                      <Tooltip arrow title="Delete Allocation">
                        <Link
                          href={""}
                          onClick={() => deleteAllocation(row.id)}
                        >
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
                  handleApi={getAllocationList}
                  count={9}
                  status={status}
                  data={allocation}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Allocation`}
          width={"sm"}
          modalBody={
            <AllocationForm
              orgId={orgId}
              allocationId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getAllocationList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"xs"}
          handleClose={handleViewClose}
          modalTitle={"Allocation Details"}
          modalBody={<AllocationView />}
        />
      </div>
    </>
  );
}
