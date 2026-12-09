import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  MeetingRoom,
  Visibility,
} from "@mui/icons-material";
import {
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
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchClassList,
  searchforlist,
} from "@/redux/slice/class/classListSlice";
import { ClassListProps } from "@/interface/class/class";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import DeleteClass from "@/network/api/authenticated/class/DeleteClass";
import { toast } from "react-toastify";
import ClassForm from "./ClassForm";
import { fetchClassView, resetView } from "@/redux/slice/class/classViewSlice";
import { useRouter } from "next/router";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import capitalizeFirstLetter from "../Utilities/CapitalizeFirstLetter";
import moment from "moment";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";

export default function ClassList({ orgId, session }: ClassListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const router = useRouter();
  const classes = useSelector((state: any) => state.classStoreList.data);
  const academic = useSelector((state: any) => state.academicStoreList.data);
  const page = useSelector((state: any) => state.classStoreList.page);
  const count = useSelector((state: any) => state.classStoreList.count);
  const search = useSelector((state: any) => state.classStoreList.search);
  const status = useSelector((state: any) => state.classStoreList.status);
  const [academicId, setAcademicId] = useState("");
  const [isFilter, setIsFilter] = useState(false);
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

  const openClass = (id: string) => {
    getClassDetails(id);
    setModalState({
      title: "Class Details",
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

  const deleteClass = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this Class?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteClassProcess(id),
    });
  };

  const deleteClassProcess = async (id: any) => {
    try {
      const posts = new DeleteClass(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getClassList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the class");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the class");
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

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getClassList();
  };

  const getAcademic = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  const getClassList = () => {
    dispatch(fetchClassList({ session, orgId, academicId, limit: 20 }));
  };

  const getClassDetails = (id: string) => {
    dispatch(fetchClassView({ session, id }));
  };

  useEffect(() => {
    getAcademic();
  }, []);

  useEffect(() => {
    getClassList();
  }, [search, page]);

  useEffect(() => {
    dispatch(resetView());
  }, []);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openClass("")}
        // handleRefresh={getClassList}
        Icon={MeetingRoom}
        isButton={true}
        title="Classes"
        buttonTitle="Add"
        searchTitle="Class"
        filter={isFilter}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            <TextField
              name="academic"
              variant="outlined"
              select
              label={"Academic"}
              value={academicId}
              onChange={(e: any) => setAcademicId(e.target.value)}
              fullWidth
              InputLabelProps={{
                shrink: !!academicId,
              }}
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Academics Year</em>
              </MenuItem>
              {academic?.map((row: any, index: number) => (
                <MenuItem key={index} value={row.id}>
                  {row.startYear}
                </MenuItem>
              ))}
            </TextField>{" "}
          </>
        }
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Code</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Academic Year</TableCell>
                <TableCell>Att. Type</TableCell>
                <TableCell>Min Att.</TableCell>
                <TableCell>Syllabus</TableCell>
                <TableCell align={"center"}>Status</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Tooltip arrow title="Reload table data">
                    <Autorenew
                      className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                      onClick={getClassList}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && classes && classes.length > 0 ? (
                classes.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.classCode ?? "--"}</TableCell>
                    <TableCell>{row.className ?? "--"}</TableCell>
                    <TableCell>
                      {moment(row.startYear).format("DD-MM-YYYY") ?? "--"} -{" "}
                      {moment(row.endYear).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>
                      {capitalizeFirstLetter(row.attendanceType) ?? "--"}
                    </TableCell>
                    <TableCell>{row.minAttendance ?? "--"}</TableCell>
                    <TableCell>{row.syllabus ?? "--"}</TableCell>
                    <TableCell>
                      <p
                        className={`${
                          row?.status ? "active-status" : "rejected-status"
                        }`}
                      >
                        {row.status ? "Active" : "Inactive"}
                      </p>
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Class">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openClass(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="View Class">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => {
                            dispatch(resetView());
                            changePage(`/class/${row?.id}/`);
                          }}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Class">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteClass(row.id)}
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
                  handleApi={getClassList}
                  count={9}
                  status={status}
                  data={classes}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Class`}
          width={"sm"}
          modalBody={
            <ClassForm
              orgId={orgId}
              classId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getClassList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
