import {
  Autorenew,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
  Refresh,
  Visibility,
} from "@mui/icons-material";
import {
  Autocomplete,
  Checkbox,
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
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { searchforlist as staffSearchList } from "@/redux/slice/staff/staffListSlice";
import { StudentListProps } from "@/interface/student/student";
import RemoteModal from "../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteStudent from "@/network/api/authenticated/student/DeleteStudent";
import { toast } from "react-toastify";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import { resetView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchStaffList } from "@/redux/slice/staff/staffListSlice";
import { LimitWords } from "../Utilities/LimitWords";
import moment from "moment";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";

export default function StudentList({ orgId, session }: StudentListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const student = useSelector((state: any) => state.studentStoreList.data);
  const page = useSelector((state: any) => state.studentStoreList.page);
  const count = useSelector((state: any) => state.studentStoreList.count);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const guardianSearch = useSelector(
    (state: any) => state.staffStoreList.search
  );
  const status = useSelector((state: any) => state.studentStoreList.status);
  const guardian = useSelector((state: any) => state.staffStoreList.data);
  const academic = useSelector((state: any) => state.academicStoreList.data);
  const router = useRouter();
  const [isFilter, setIsFilter] = useState(false);
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [isWithdraw, setIsWithdrawn] = useState(false);
  const [academicId, setAcademicId] = useState("all");
  const [guardianId, setGurdianId] = useState<any>([]);
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const deleteStudent = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this Student?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteStudentProcess(id),
    });
  };

  const deleteStudentProcess = async (id: any) => {
    try {
      const posts = new DeleteStudent(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getStudentList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the student");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the student");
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

  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: classId ?? "",
        divisionId,
        guardianId: guardianId?.userId,
        limit: 20,
        isMain: true,
        academicId,
        isWithdraw,
      })
    );
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getStudentList();
  };

  const getAcademic = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  const getClassList = () => {
    dispatch(fetchClassList({ session, orgId, academicId: academicId }));
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getGurdianList = () => {
    dispatch(fetchStaffList({ session, orgId, role: "PARENT", t: "parent" }));
  };

  useEffect(() => {
    getAcademic();
  }, []);

  useEffect(() => {
    getClassList();
  }, [academicId]);

  useEffect(() => {
    getGurdianList();
  }, [guardianSearch]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    getStudentList();
    dispatch(resetView());
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => {
          changePage(`/student/form/`);
          dispatch(resetView());
        }}
        // handleRefresh={getStudentList}
        Icon={EditCalendar}
        isButton={true}
        title="Students"
        buttonTitle="Add"
        searchTitle=""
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
              <MenuItem value="all">
                <em className="text-gray-400">Select Academics Year</em>
              </MenuItem>
              {academic?.map((row: any, index: number) => (
                <MenuItem key={index} value={row.id}>
                  {row.startYear}
                </MenuItem>
              ))}
            </TextField>{" "}
            <TextField
              name="class"
              variant="outlined"
              select
              label="Class"
              value={classId ?? ""}
              onChange={(e: any) => setClassId(e.target.value)}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Class</em>
              </MenuItem>
              {classes?.map((row: any, index: number) => (
                <MenuItem key={index} value={row?.id}>
                  {row?.className}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name="division"
              variant="outlined"
              select
              label="Division"
              value={divisionId ?? ""}
              onChange={(e: any) => setDivisionId(e.target.value)}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Division</em>
              </MenuItem>
              {batch?.map((row: any, index: number) => (
                <MenuItem key={index} value={row?.id}>
                  {row?.name}
                </MenuItem>
              ))}
            </TextField>
            <Autocomplete
              options={guardian || []}
              getOptionLabel={(option) => option.name || ""}
              onChange={(event, newValue) => setGurdianId(newValue)}
              value={guardianId || null}
              onInputChange={(event, value) => {
                dispatch(staffSearchList(value));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  name="classTeacher"
                  variant="outlined"
                  label="Guardian"
                  fullWidth
                  className="common-input tw-filter-input"
                  size="small"
                />
              )}
            />
            <div className="flex items-center">
              <Checkbox
                name="status"
                color="success"
                className="common-input"
                checked={isWithdraw}
                size="small"
                onClick={() => {
                  setIsWithdrawn(!isWithdraw);
                }}
                sx={{
                  color: "#039c7f",
                  "&.Mui-checked": {
                    color: "#039c7f",
                  },
                }}
              />
              <p>{"Present"}</p>
            </div>
          </>
        }
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell style={{ minWidth: "100px" }}>Adm. No.</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Academic</TableCell>
                <TableCell style={{ minWidth: "120px" }}>Class</TableCell>
                <TableCell>Guardian</TableCell>
                <TableCell style={{ minWidth: "150px" }}>
                  Phone Number
                </TableCell>
                {/* <TableCell align={"center"}>Form Status</TableCell> */}
                <TableCell align={"center"}>
                  Action
                  <Tooltip arrow title="Reload table data">
                    <Autorenew
                      className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                      onClick={getStudentList}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && student.length > 0 ? (
                student.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.admission ?? "--"}</TableCell>
                    <TableCell>
                      <Tooltip
                        arrow
                        title={!row?.isCompleted && "Incomplete Form"}
                      >
                        <p
                          className={`${
                            !row?.isCompleted && "text-red-500 cursor-pointer"
                          }`}
                        >
                          {row.name ?? "--"}
                        </p>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      {moment(row.startYear).format("DD-MM-YYYY") ?? "--"} -{" "}
                      {moment(row.endYear).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>
                      {row.class ?? "--"} / {row.batch ?? "--"}
                    </TableCell>
                    <TableCell>{row.guardian ?? "--"}</TableCell>
                    <TableCell>{row.guardianPhoneNumber ?? "--"}</TableCell>
                    {/* <TableCell align={"center"}>
                      <p
                        className={`${
                          row?.isCompleted
                            ? "active-status !w-full"
                            : "rejected-status !w-full"
                        }`}
                      >
                        {row.isCompleted ? "Completed" : "Incomplete"}
                      </p>
                    </TableCell> */}
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Student">
                        <Link
                          href={`/student/form/${row?.id}`}
                          // onClick={() => changePage(`/student/form/${row?.id}`)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View Student">
                        <Link
                          href={`/student/${row?.id}`}
                          className={"cursor-pointer inline"}
                          // onClick={() => changePage(`/student/${row?.id}`)}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </Link>
                      </Tooltip>
                      {/* <Tooltip arrow title="Delete Student">
                        <Link href={""} onClick={() => deleteStudent(row.id)}>
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </Link>
                      </Tooltip> */}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getStudentList}
                  count={9}
                  status={status}
                  data={student}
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
      </div>
    </>
  );
}
