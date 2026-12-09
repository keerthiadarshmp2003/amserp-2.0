import {
  Autorenew,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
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
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchAcademicList,
  searchforlist,
} from "@/redux/slice/academic/academicListSlice";
import { AcademicListProps } from "@/interface/academic/academic";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteAcademic from "@/network/api/authenticated/academic/DeleteAcademic";
import { toast } from "react-toastify";
import RemoteLoading from "../RemoteService/RemoteLoading";
import AcademicForm from "./AcademicForm";
import AcademicView from "./AcademicView";
import {
  fetchAcademicView,
  resetView,
} from "@/redux/slice/academic/academicViewSlice";
import { getMonthName } from "../Utilities/getMonth";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";

export default function AcademicList({ orgId, session }: AcademicListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const academic = useSelector((state: any) => state.academicStoreList.data);
  const page = useSelector((state: any) => state.academicStoreList.page);
  const count = useSelector((state: any) => state.academicStoreList.count);
  const search = useSelector((state: any) => state.academicStoreList.search);
  const status = useSelector((state: any) => state.academicStoreList.status);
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

  const openAcademic = (id: string) => {
    getAcademicDetails(id);
    setModalState({
      title: "Academic Details",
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

  const openAcademicDetails = (id: string) => {
    getAcademicDetails(id);
    setModalViewState({
      title: "Academic Details",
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

  const deleteAcademic = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this Academic?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteAcademicProcess(id),
    });
  };

  const deleteAcademicProcess = async (id: any) => {
    try {
      const posts = new DeleteAcademic(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getAcademicList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the academic");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the academic");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getAcademicList = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  const getAcademicDetails = (id: string) => {
    dispatch(fetchAcademicView({ session, id }));
  };

  useEffect(() => {
    getAcademicList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openAcademic("")}
        Icon={EditCalendar}
        isButton={true}
        title="Academics"
        buttonTitle="Add"
        searchTitle=""
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Start Year</TableCell>
                <TableCell>Start Month</TableCell>
                <TableCell>End Year</TableCell>
                <TableCell>End Month</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getAcademicList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && academic.length > 0 ? (
                academic.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.startYear ?? "--"}</TableCell>
                    <TableCell>
                      {getMonthName(Number(row.startMonth)) ?? "--"}
                    </TableCell>
                    <TableCell>{row.endYear}</TableCell>
                    <TableCell>
                      {getMonthName(Number(row.endMonth)) ?? "--"}
                    </TableCell>
                    <TableCell align={"center"}>
                      <p
                        className={`${
                          row?.status ? "active-status" : "rejected-status"
                        }`}
                      >
                        {row.status ? "Active" : "Inactive"}
                      </p>
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Academic">
                        <Link href={""} onClick={() => openAcademic(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View Academic">
                        <Link
                          href={""}
                          onClick={() => openAcademicDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="Delete Academic">
                        <Link href={""} onClick={() => deleteAcademic(row.id)}>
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
                  handleApi={getAcademicList}
                  count={7}
                  status={status}
                  data={academic}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Academic`}
          width={"sm"}
          modalBody={
            <AcademicForm
              orgId={orgId}
              academicId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getAcademicList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Academic Details"}
          modalBody={<AcademicView />}
        />
      </div>
    </>
  );
}
