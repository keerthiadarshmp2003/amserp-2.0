import { EditCalendar, ViewList, ViewModule } from "@mui/icons-material";
import { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSubjectList,
  searchforlist,
} from "@/redux/slice/subject/subjectListSlice";
import { SubjectListProps } from "@/interface/subject/subject";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import DeleteSubject from "@/network/api/authenticated/subject/DeleteSubject";
import { toast } from "react-toastify";
import SubjectForm from "./SubjectForm";
import SubjectView from "./SubjectView";
import {
  fetchSubjectView,
  resetView,
} from "@/redux/slice/subject/subjectViewSlice";
import useIsTeacher from "../Utilities/isTeacher";
import EnquiryBoard from "./EnquiryBoard";
import { ToggleButton, ToggleButtonGroup, styled } from "@mui/material";
import EnquiryTableContainer from "./EnquiryTableContainer";

const CustomToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  "& .MuiToggleButton-root": {
    minWidth: "auto",
  },
}));

const CustomToggleButton = styled(ToggleButton)(({ theme }) => ({
  padding: theme.spacing(0.5),
  width: "30px",
  height: "30px",
}));

export default function EnquiryList({ orgId, session }: SubjectListProps) {
  const dispatch = useDispatch<any>();
  const isTeacher = useIsTeacher();
  const rowsPerPage = 20;
  const enquiry = useSelector((state: any) => state.subjectStoreList.data);
  const page = useSelector((state: any) => state.subjectStoreList.page);
  const count = useSelector((state: any) => state.subjectStoreList.count);
  const search = useSelector((state: any) => state.subjectStoreList.search);
  const status = useSelector((state: any) => state.subjectStoreList.status);
  const [view, setView] = useState("list");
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

  const handleChange = (
    event: React.MouseEvent<HTMLElement>,
    nextView: string
  ) => {
    setView(nextView);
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
        handleRefresh={getSubjectList}
        title="Enquires"
        buttonTitle="Add"
        searchTitle=""
      />
      <div className="min-h-[80vh] w-full bg-white">
        <div className="flex justify-between items-center pl-4">
          <div className="flex py-3 ">
            <div className="mr-5 flex items-center ml-2">
              <div
                className={`bg-gradient-to-r
              h-[15px] w-[15px] p-1 rounded-[2px] float-end from-red-600 to-red-400
              `}
              ></div>
              <p className="ml-1 text-[12px]">: High</p>
            </div>
            <div className="mr-5 flex items-center">
              <div
                className={`bg-gradient-to-r
              h-[15px] w-[15px] p-1 rounded-[2px] float-end from-blue-600 to-blue-400
              `}
              ></div>
              <p className="ml-1 text-[12px]">: Medium</p>
            </div>
            <div className="mr-5 flex items-center">
              <div
                className={`bg-gradient-to-r
              h-[15px] w-[15px] p-1 rounded-[2px] float-end from-green-600 to-green-400
              `}
              ></div>
              <p className="ml-1 text-[12px]">: Low</p>
            </div>
          </div>
          <div className="flex pr-4">
            <CustomToggleButtonGroup
              orientation="horizontal"
              value={view}
              exclusive
              onChange={handleChange}
            >
              <CustomToggleButton value="list" aria-label="list">
                <ViewList />
              </CustomToggleButton>
              <CustomToggleButton value="module" aria-label="module">
                <ViewModule />
              </CustomToggleButton>
            </CustomToggleButtonGroup>
          </div>
        </div>
        {view === "list" ? (
          <EnquiryTableContainer
            enquiry={enquiry}
            status={status}
            rowsPerPage={rowsPerPage}
            count={count}
            search={search}
            page={page}
            getEnquiryList={getSubjectList}
            openEnquiry={openSubject}
            openEnquiryDetails={openSubjectDetails}
            deleteEnquiry={deleteSubject}
          />
        ) : (
          <EnquiryBoard />
        )}
      </div>
      <div>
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
