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
  fetchStudyMaterialList,
  searchforlist,
} from "@/redux/slice/studyMaterial/studyMaterialListSlice";
import { StudyMaterialListProps } from "@/interface/studyMaterial/studyMaterial";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteStudyMaterial from "@/network/api/authenticated/studyMaterials/DeleteStudyMaterial";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import moment from "moment";
import {
  fetchStudyMaterialView,
  resetView,
} from "@/redux/slice/studyMaterial/studyMaterialViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import { LimitWords } from "@/components/Utilities/LimitWords";
import StudyMaterialForm from "./StudyMaterialForm";
import StudyMaterialView from "./StudyMaterialView";

export default function StudyMaterialList({
  session,
  orgId,
  classId,
  divisionId,
}: StudyMaterialListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const studyMaterial = useSelector(
    (state: any) => state.studyMaterialStoreList.data
  );
  const page = useSelector((state: any) => state.studyMaterialStoreList.page);
  const count = useSelector((state: any) => state.studyMaterialStoreList.count);
  const search = useSelector(
    (state: any) => state.studyMaterialStoreList.search
  );
  const status = useSelector(
    (state: any) => state.studyMaterialStoreList.status
  );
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

  const openStudyMaterial = (id: string) => {
    getStudyMaterialDetails(id);
    setModalState({
      title: "StudyMaterial Details",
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

  const openStudyMaterialDetails = (id: string) => {
    getStudyMaterialDetails(id);
    setModalViewState({
      title: "Study Material Details",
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

  const deleteStudyMaterial = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this study material?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteStudyMaterialProcess(id),
    });
  };

  const deleteStudyMaterialProcess = async (id: any) => {
    try {
      const posts = new DeleteStudyMaterial(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getStudyMaterialList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the study material");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the study material");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getStudyMaterialList = () => {
    dispatch(fetchStudyMaterialList({ session, orgId, classId, divisionId }));
  };

  const getStudyMaterialDetails = (id: string) => {
    dispatch(fetchStudyMaterialView({ session, id }));
  };

  useEffect(() => {
    getStudyMaterialList();
  }, [search, page]);

  return (
    <>
      <div className="pt-4">
        <div className=" flex justify-between items-center">
          <p className="mb-2 text-[20px] text-gray-500">Study Material List</p>
          <Tooltip title="Add" arrow>
            <AddIcon
              className="tw-mini-header-button"
              onClick={() => openStudyMaterial("")}
            />
          </Tooltip>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Created Date</TableCell>
                {/* <TableCell align={"center"}>Status</TableCell> */}
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getStudyMaterialList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && studyMaterial.length > 0 ? (
                studyMaterial.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{LimitWords(row.title, 3) ?? "--"}</TableCell>
                    <TableCell>{row.subject ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? "--"}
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
                      {/* <Tooltip arrow title="Edit StudyMaterial">
                        <Link
                          href={""}
                          onClick={() => openStudyMaterial(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip> */}
                      <Tooltip arrow title="View Study Material">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openStudyMaterialDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Study Material">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteStudyMaterial(row.id)}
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
                  handleApi={getStudyMaterialList}
                  count={7}
                  status={status}
                  data={studyMaterial}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Study Material`}
          width={"xs"}
          modalBody={
            <StudyMaterialForm
              orgId={orgId}
              classId={classId}
              divisionId={divisionId}
              studyMaterialId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getStudyMaterialList}
              session={session}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"sm"}
          handleClose={handleViewClose}
          modalTitle={"Study Material Details"}
          modalBody={<StudyMaterialView />}
        />
      </div>
    </>
  );
}
