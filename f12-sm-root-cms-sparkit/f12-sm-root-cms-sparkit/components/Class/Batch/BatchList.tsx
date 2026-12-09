import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  RoomPreferences,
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
  fetchBatchList,
  searchforlist,
} from "@/redux/slice/batch/batchListSlice";
import { BatchListProps } from "@/interface/batch/batch";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import DeleteBatch from "@/network/api/authenticated/batch/DeleteBatch";
import { toast } from "react-toastify";
import BatchForm from "./BatchForm";
import { fetchBatchView, resetView } from "@/redux/slice/batch/batchViewSlice";
import moment from "moment";
import { useRouter } from "next/router";
import AddIcon from "@mui/icons-material/Add";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import useIsTeacher from "@/components/Utilities/isTeacher";

export default function BatchList({
  orgId,
  session,
  classId,
  isMain,
}: BatchListProps) {
  const isTeacher = useIsTeacher();
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const page = useSelector((state: any) => state.batchStoreList.page);
  const count = useSelector((state: any) => state.batchStoreList.count);
  const search = useSelector((state: any) => state.batchStoreList.search);
  const status = useSelector((state: any) => state.batchStoreList.status);
  const router = useRouter();
  const [modalState, setModalState] = useState<any>({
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

  const openBatch = (id: string | any) => {
    getBatchDetails(id);
    setModalState({
      title: "Division Details",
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

  const deleteBatch = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this division?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteBatchProcess(id),
    });
  };

  const deleteBatchProcess = async (id: any) => {
    try {
      const posts = new DeleteBatch(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getBatchList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the batch");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the batch");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({ session, orgId, classId, isMain, isNewClass: false })
    );
  };

  const getBatchDetails = (id: string) => {
    if (classId && id) {
      dispatch(fetchBatchView({ session, id }));
    }
  };

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

  useEffect(() => {
    if (classId || isMain) {
      getBatchList();
    }
  }, [search, page, classId]);

  return (
    <>
      <div className="pt-1">
        {isMain ? (
          <RemoteMiniHeader
            // handleSearch={(value: string) => {
            //   dispatch(searchforlist(value));
            // }}
            // handleButton={() => openBatch("")}
            // handleRefresh={getClassList}
            Icon={RoomPreferences}
            // isButton={true}
            title="Division"
            buttonTitle="Add"
            searchTitle="Class"
          />
        ) : (
          <div className=" flex justify-between">
            <p className="mb-2 text-[20px] text-gray-500">Division List</p>
            <Tooltip title="Add" arrow>
              <AddIcon
                className="tw-mini-header-button"
                onClick={() => openBatch(null)}
              />
            </Tooltip>
          </div>
        )}
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                {isTeacher && <TableCell>Class</TableCell>}
                <TableCell>Division</TableCell>
                <TableCell>Class Teacher</TableCell>
                <TableCell>Start Date - End Date</TableCell>
                <TableCell>Max. Students</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getBatchList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && batch.length > 0 ? (
                batch.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    {isTeacher && (
                      <TableCell>{row.className ?? "--"}</TableCell>
                    )}
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.classTeacherName ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row.startDate).format("DD-MM-YYYY") ?? "--"} -{" "}
                      {moment(row.endDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>{row.maxNoStudents ?? "--"}</TableCell>
                    <TableCell>
                      <p
                        className={`${
                          row?.status ? "active-status" : "rejected-status"
                        }`}
                      >
                        {" "}
                        {row.status ? "Active" : "Inactive"}
                      </p>
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      {!isMain && (
                        <Tooltip arrow title="Edit Division">
                          <div
                            className={"cursor-pointer inline"}
                            onClick={() => openBatch(row.id)}
                          >
                            <EditOutlined className={`tw-edit-button`} />
                          </div>
                        </Tooltip>
                      )}
                      <Tooltip arrow title="View Division">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() =>
                            changePage(
                              isMain
                                ? `/division/${row?.id}`
                                : `/class/${classId}/${row?.id}`
                            )
                          }
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      {!isMain && (
                        <Tooltip arrow title="Delete Division">
                          <div
                            className={"cursor-pointer inline"}
                            onClick={() => deleteBatch(row.id)}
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
                  handleApi={getBatchList}
                  count={8}
                  status={status}
                  data={batch}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Division`}
          width={"sm"}
          modalBody={
            <BatchForm
              orgId={orgId}
              classId={classId}
              batchId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getBatchList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
