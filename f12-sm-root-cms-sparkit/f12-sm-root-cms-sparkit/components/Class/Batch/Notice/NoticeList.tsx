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
  fetchNoticeList,
  searchforlist,
} from "@/redux/slice/notice/noticeListSlice";
import { NoticeListProps } from "@/interface/notice/notice";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteNotice from "@/network/api/authenticated/notice/DeleteNotice";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import {
  fetchNoticeView,
  resetView,
} from "@/redux/slice/notice/noticeViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import NoticeForm from "./NoticeForm";
import NoticeView from "./NoticeView";
import { LimitWords } from "@/components/Utilities/LimitWords";

export default function NoticeList({
  session,
  orgId,
  classId,
  divisionId,
}: NoticeListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const notice = useSelector((state: any) => state.noticeStoreList.data);
  const page = useSelector((state: any) => state.noticeStoreList.page);
  const count = useSelector((state: any) => state.noticeStoreList.count);
  const search = useSelector((state: any) => state.noticeStoreList.search);
  const status = useSelector((state: any) => state.noticeStoreList.status);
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

  const openNotice = (id: string) => {
    getNoticeDetails(id);
    setModalState({
      title: "Notice Details",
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

  const openNoticeDetails = (id: string) => {
    getNoticeDetails(id);
    setModalViewState({
      title: "Notice Details",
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

  const deleteNotice = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this notice?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteNoticeProcess(id),
    });
  };

  const deleteNoticeProcess = async (id: any) => {
    try {
      const posts = new DeleteNotice(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getNoticeList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the notice");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the notice");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getNoticeList = () => {
    dispatch(fetchNoticeList({ session, orgId, classId, divisionId }));
  };

  const getNoticeDetails = (id: string) => {
    dispatch(fetchNoticeView({ session, id }));
  };

  useEffect(() => {
    getNoticeList();
  }, [search, page]);

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Notice List</p>
          <Tooltip title="Add" arrow>
            <AddIcon
              className="tw-mini-header-button"
              onClick={() => openNotice("")}
            />
          </Tooltip>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Created Date</TableCell>
                <TableCell align={"center"}>Severity</TableCell>
                {/* <TableCell align={"center"}>Status</TableCell> */}
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getNoticeList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && notice.length > 0 ? (
                notice.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{LimitWords(row.message, 3) ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>
                      <p
                        className={`${
                          row?.severity === "LOW"
                            ? "active-status"
                            : row?.severity === "MEDIUM"
                            ? "pending-status"
                            : "rejected-status"
                        }`}
                      >
                        {row?.severity === "LOW"
                          ? "Low"
                          : row?.severity === "MEDIUM"
                          ? "Medium"
                          : "High"}
                      </p>
                    </TableCell>
                    {/* <TableCell align={"center"}>
                      <p
                        className={`${
                          row?.status ? "active-status" : "rejected-status"
                        }`}
                      >
                        {row.status ? "Active" : "Inactive"}
                      </p>
                    </TableCell> */}
                    <TableCell align={"center"} width={200}>
                      {/* <Tooltip arrow title="Edit Notice">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openNotice(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </div>
                      </Tooltip> */}
                      <Tooltip arrow title="View Notice">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openNoticeDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Notice">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteNotice(row.id)}
                        >
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </div>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getNoticeList}
                  count={7}
                  status={status}
                  data={notice}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Notice`}
          width={"xs"}
          modalBody={
            <NoticeForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              noticeId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getNoticeList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"xs"}
          handleClose={handleViewClose}
          modalTitle={"Notice Details"}
          modalBody={<NoticeView />}
        />
      </div>
    </>
  );
}
