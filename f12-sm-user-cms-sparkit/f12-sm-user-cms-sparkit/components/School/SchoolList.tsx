import { DeleteOutlined, EditOutlined, Visibility } from "@mui/icons-material";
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
import React, { useEffect, useRef, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../components/RemoteService/RemoteMiniHeader";
import GroupsIcon from "@mui/icons-material/Groups";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchSchoolList,
  searchforlist,
} from "@/redux/slice/school/schoolListSlice";
import { SchoolProps } from "@/interface/school/school";
import { useSession } from "next-auth/react";
import RemoteModal from "../../components/RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import SchoolView from "./SchoolView";
import SchoolForm from "./SchoolForm";
import {
  fetchSchoolView,
  resetView,
} from "@/redux/slice/school/schoolViewSlice";
import Link from "next/link";
import DeleteSchool from "@/network/api/authenticated/school/DeleteSchool";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RemoteTableInstant from "../../components/RemoteService/RemoteTableInstant";

export default function SchoolList(props: SchoolProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const { data: hookSession } = useSession();
  const session = (props as any)?.session ?? hookSession;
  const page = useSelector((state: any) => state.schoolStoreList.page);
  const count = useSelector((state: any) => state.schoolStoreList.count);
  const search = useSelector((state: any) => state.schoolStoreList.search);
  const status = useSelector((state: any) => state.schoolStoreList.status);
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

  const openSchool = (id: string) => {
    getSchoolDetails(id);
    setModalState({
      title: "School Details",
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

  const openSchoolDetails = (id: string) => {
    getSchoolDetails(id);
    setModalViewState({
      title: "School Details",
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

  const deleteSchool = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this School?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteSchoolProcess(id),
    });
  };

  const deleteSchoolProcess = async (id: any) => {
    try {
      const posts = new DeleteSchool(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getSchoolList();
        toast.success("Successfully deleted !");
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

  // redux intergration//////////////////////////////////////////////////////////
  // redux seletor

  const isFirstRender = useRef(true);
  const school = useSelector((state: any) => state.schoolStoreList.data);
  const isChange = useSelector((state: any) => state.schoolStoreList.isChange);

  // redux dispatch
  const accessToken = (session as any)?.accessToken;
  const getSchoolList = () => {
    if (!accessToken) return;
    dispatch(fetchSchoolList({ session }));
  };

  // call
  useEffect(() => {
    if (!accessToken) return;
    if (isChange || school?.length === 0) {
      getSchoolList();
    }

    if (!isFirstRender.current) {
      getSchoolList();
    } else {
      isFirstRender.current = false;
    }
  }, [page, search, accessToken]);

  // redux seletor
  const schoolDetails = useSelector((state: any) => state.schoolStoreView.data);
  const stateId = useSelector((state: any) => state.schoolStoreView.id);

  // redux dispatch
  const getSchoolDetails = async (schoolId: string) => {
    if ((schoolDetails?.length === 0 || stateId !== schoolId) && schoolId) {
      await dispatch(fetchSchoolView({ session, id: schoolId }));
    } else {
      // openSchoolDetails(schoolId);
    }
  };

  // reset state

  ////////////////////////////////////////////////////

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openSchool("")}
        Icon={GroupsIcon}
        isButton={true}
        title="Schools"
        buttonTitle="Add"
        searchTitle="School"
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Names</TableCell>
                <TableCell>Reg No.</TableCell>
                <TableCell>Status</TableCell>
                {/* <TableCell align={"center"}>Status</TableCell> */}
                <TableCell align={"center"}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {school.length > 0 ? (
                school.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.regNo}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit School">
                        <Link href={""} onClick={() => openSchool(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View School">
                        <Link
                          href={""}
                          onClick={() => openSchoolDetails(row.id)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="Delete School">
                        <Link href={""} onClick={() => deleteSchool(row.id)}>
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
                  handleApi={getSchoolList}
                  count={5}
                  status={status}
                  data={school}
                />
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div"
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} School`}
          width={"md"}
          modalBody={
            <SchoolForm
              data={schoolDetails}
              session={session}
              schoolId={modalState.id}
              handleClose={handleClose}
              handleLoadlist={getSchoolList}
              handleLoadView={getSchoolDetails}
            />
          }
        />

        <RemoteModal
          open={modalViewState.isOpen}
          width={"md"}
          handleClose={handleViewClose}
          modalTitle={"Chinmaya Mandiram"}
          subTitle={"NUM-298423"}
          modalBody={
            <SchoolView
              session={session}
              handleLoadView={getSchoolDetails}
              handleLoadlist={getSchoolList}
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
