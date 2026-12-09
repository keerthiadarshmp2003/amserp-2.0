import {
  Autorenew,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
  Refresh,
  Visibility,
} from "@mui/icons-material";
import {
  Switch,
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
  fetchAlbumList,
  searchforlist,
} from "@/redux/slice/album/albumListSlice";
import { AlbumListProps } from "@/interface/album/album";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteAlbum from "@/network/api/authenticated/album/DeleteAlbum";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import { fetchAlbumView, resetView } from "@/redux/slice/album/albumViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import AlbumForm from "./AlbumForm";
import { LimitWords } from "@/components/Utilities/LimitWords";
import AlbumView from "./AlbumView";
import UpdateAlbum from "@/network/api/authenticated/album/UpdateAlbum";

export default function AlbumList({
  session,
  orgId,
  classId,
  divisionId,
}: AlbumListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const [isClick, setIsClick] = useState(false);
  const album = useSelector((state: any) => state.albumStoreList.data);
  const page = useSelector((state: any) => state.albumStoreList.page);
  const count = useSelector((state: any) => state.albumStoreList.count);
  const search = useSelector((state: any) => state.albumStoreList.search);
  const status = useSelector((state: any) => state.albumStoreList.status);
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

  const openAlbum = (id: string) => {
    getAlbumDetails(id);
    setModalState({
      title: "Album Details",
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

  const openAlbumDetails = (id: string) => {
    getAlbumDetails(id);
    setModalViewState({
      title: "Album Details",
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

  const deleteAlbum = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this Album?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteAlbumProcess(id),
    });
  };

  const deleteAlbumProcess = async (id: any) => {
    try {
      const posts = new DeleteAlbum(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getAlbumList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the album");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the album");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAlbumList = () => {
    dispatch(fetchAlbumList({ session, orgId, classId, divisionId }));
  };

  const getAlbumDetails = (id: string) => {
    dispatch(fetchAlbumView({ session, id }));
  };

  useEffect(() => {
    getAlbumList();
  }, [search, page]);

  const handleChangeStatus = async (data: any) => {
    try {
      const api = new UpdateAlbum(data.id);
      api.input(orgId, data?.title, data?.status, classId, divisionId);
      const res = await api.fetch(session);
      if (res.success) {
        setIsClick(false);
        getAlbumList();
      } else {
        setIsClick(false);
        toast.error(
          res.meta.message ? res.meta.message : "Something went wrong !"
        );
      }
    } catch (error: any) {
      toast.error(error ? error : "Something went wrong !");
    }
  };

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Album List</p>
          <Tooltip title="Add" arrow>
            <AddIcon
              className="tw-mini-header-button"
              onClick={() => openAlbum("")}
            />
          </Tooltip>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                {/* <TableCell>No. of Images</TableCell> */}
                <TableCell>Title</TableCell>
                <TableCell>Created Date</TableCell>
                {/* <TableCell align={"center"}>Status</TableCell> */}
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getAlbumList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && album.length > 0 ? (
                album.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    {/* <TableCell>{row.images?.length ?? "--"}</TableCell> */}
                    <TableCell>{LimitWords(row.title, 30) ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    {/* <TableCell align={"center"}>
                      <Switch
                        checked={row?.status ?? false}
                        onChange={() => handleChangeStatus(row)}
                        color="primary"
                      />
                      <p
                        className={`${
                          row?.status ? "active-status" : "rejected-status"
                        }`}
                      >
                        {row.status ? "Active" : "Inactive"}
                      </p>
                    </TableCell> */}
                    <TableCell align={"center"} width={200}>
                      {/* <Tooltip arrow title="Edit Album">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openAlbum(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </div>
                      </Tooltip> */}
                      <Tooltip arrow title="View Album">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openAlbumDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Album">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteAlbum(row.id)}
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
                  handleApi={getAlbumList}
                  count={7}
                  status={status}
                  data={album}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Album`}
          width={"xs"}
          modalBody={
            <AlbumForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              albumId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getAlbumList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Album Details"}
          modalBody={<AlbumView />}
        />
      </div>
    </>
  );
}
