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
  fetchSubjectList,
  searchforlist,
} from "@/redux/slice/subject/subjectListSlice";
import { SubjectListProps } from "@/interface/subject/subject";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteSubject from "@/network/api/authenticated/subject/DeleteSubject";
import { toast } from "react-toastify";
import moment from "moment";
import SubjectForm from "./SubjectForm";
import SubjectView from "./SubjectView";
import {
  fetchSubjectView,
  resetView,
} from "@/redux/slice/subject/subjectViewSlice";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import useIsTeacher from "../Utilities/isTeacher";

export default function SubjectList({ orgId, session }: SubjectListProps) {
  const dispatch = useDispatch<any>();
  const isTeacher = useIsTeacher();
  const rowsPerPage = 20;
  const subject = useSelector((state: any) => state.subjectStoreList.data);
  const page = useSelector((state: any) => state.subjectStoreList.page);
  const count = useSelector((state: any) => state.subjectStoreList.count);
  const search = useSelector((state: any) => state.subjectStoreList.search);
  const status = useSelector((state: any) => state.subjectStoreList.status);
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

  const openSubject = (id: string) => {
    getSubjectDetails(id);
    setModalState({
      title: "Subject Details",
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

  const openSubjectDetails = (id: string) => {
    getSubjectDetails(id);
    setModalViewState({
      title: "Subject Details",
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

  const deleteSubject = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this subject?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteSubjectProcess(id),
    });
  };

  const deleteSubjectProcess = async (id: any) => {
    try {
      const posts = new DeleteSubject(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getSubjectList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the subject");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the subject");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getSubjectList = () => {
    dispatch(fetchSubjectList({ session, orgId }));
  };

  const getSubjectDetails = (id: string) => {
    dispatch(fetchSubjectView({ session, id }));
  };

  useEffect(() => {
    getSubjectList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openSubject("")}
        Icon={EditCalendar}
        isButton={!isTeacher}
        // handleRefresh={getSubjectList}
        title="Subjects"
        buttonTitle="Add"
        searchTitle=""
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Code</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Created Date</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getSubjectList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && subject.length > 0 ? (
                subject.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.code ?? "--"}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY")}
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
                      {!isTeacher && (
                        <Tooltip arrow title="Edit Subject">
                          <Link href={""} onClick={() => openSubject(row.id)}>
                            <EditOutlined className={`tw-edit-button`} />
                          </Link>
                        </Tooltip>
                      )}
                      <Tooltip arrow title="View Subject">
                        <Link
                          href={""}
                          onClick={() => openSubjectDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      {!isTeacher && (
                        <Tooltip arrow title="Delete Subject">
                          <Link href={""} onClick={() => deleteSubject(row.id)}>
                            <DeleteOutlined
                              className={`tw-delete-button`}
                              color={"secondary"}
                            />
                          </Link>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getSubjectList}
                  count={7}
                  status={status}
                  data={subject}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Subject`}
          width={"sm"}
          modalBody={
            <SubjectForm
              orgId={orgId}
              subjectId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getSubjectList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"xs"}
          handleClose={handleViewClose}
          modalTitle={"Subject Details"}
          modalBody={<SubjectView />}
        />
      </div>
    </>
  );
}
