import {
  Autorenew,
  DeleteSweep,
  Filter,
  FilterAlt,
  PlaylistAdd,
  Print,
} from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Grid,
  MenuItem,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  searchforlist,
} from "@/redux/slice/collection/feePaidListSlice";
import { CollectionPaidProps } from "@/interface/collection/collection";
import RemoteModal from "../../RemoteService/RemoteModal";
import { CollectionPaidModal, DeleteModal } from "@/interface/modal";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import { fetchFeePaidList } from "@/redux/slice/collection/feePaidListSlice";
import CollectionPaidListCard from "./CollectionPaidListCard";
import CollectionReport from "./CollectionReport";
import { fetchReport } from "@/redux/slice/collection/feeReportSlice";
import DeletePaidDetails from "@/network/api/authenticated/collection/DeletePaidDetails";
import { toast } from "react-toastify";
import { Controller } from "react-hook-form";
import DeletePaidDetailsForm from "./DeletePaidDetailsForm";
import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import {
  searchforlist as studentSearchList,
  fetchStudentList,
} from "@/redux/slice/student/studentListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import DeletedReceiptsList from "./DeletedReceiptsList";

const Menu = [
  { name: "Paid List", icon: PlaylistAdd, icon2: null },
  { name: "Deleted Receipt", icon: DeleteSweep, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const CollectListContainer = ({
  isMain,
  selectedPaid,
  openCollection,
  isCheckedStatement,
  handleAllStatement,
  getCollectionList,
  collection,
  setSelectedPaid,
  count,
  handleChangePage,
  rowsPerPage,
  page,
  deleteModel,
  studentName,
  handleFilter,
}: any) => {
  const status = useSelector((state: any) => state.feePaidStoreList.status);
  return (
    <>
      <div
        className={` flex  items-center bg-white ${
          isMain ? "pr-5 justify-between" : "justify-end"
        }`}
      >
        {isMain && (
          <p className="pl-5 text-[#23947f] ">
            {studentName
              ? `Selected student is ${studentName}`
              : `Select student from the above student`}

            <FilterAlt onClick={handleFilter} className="ml-2 cursor-pointer" />
          </p>
        )}
        <Tooltip
          title={
            selectedPaid && selectedPaid?.length > 0
              ? "Generate"
              : "Please select atleast one"
          }
          arrow
        >
          <Button
            sx={{
              textTransform: "none",
            }}
            onClick={() =>
              selectedPaid && selectedPaid?.length > 0 && openCollection()
            }
            color="primary"
            className={` ${
              selectedPaid && selectedPaid?.length > 0
                ? "bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                : "!bg-gray-400 !cursor-not-allowed"
            }  !text-white   !my-3 shadow-sm`}
          >
            <Print className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
            Generate Report
          </Button>
        </Tooltip>
      </div>
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell style={{ minWidth: "100px" }}>Type</TableCell>
              <TableCell style={{ minWidth: "100px" }}>Sub Cat</TableCell>
              <TableCell>Amt</TableCell>
              <TableCell>Paid Date</TableCell>
              {/* <TableCell>Fine</TableCell>
                <TableCell>Discount</TableCell> */}
              <TableCell>Method</TableCell>
              {/* <TableCell style={{ minWidth: "100px" }}>Cheq No.</TableCell> */}
              <TableCell>Remark</TableCell>
              <TableCell align={"center"} style={{ minWidth: "100px" }}>
                Action
              </TableCell>
              <TableCell
                align={"center"}
                className="!flex"
                // style={{ height: "61px" }}
              >
                <Checkbox
                  sx={{
                    color: "#fff",
                    "&.Mui-checked": {
                      color: "#fff",
                    },
                  }}
                  className="common-input relative left-[10px]"
                  checked={isCheckedStatement()}
                  onChange={handleAllStatement}
                  onClick={(e) => e.stopPropagation()}
                />
                <Autorenew
                  className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[20px] top-[15px]"
                  onClick={getCollectionList}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && collection.length > 0 ? (
              collection.map((row: any, index: number) => (
                <CollectionPaidListCard
                  key={index}
                  data={row}
                  index={index}
                  selectedPaid={selectedPaid}
                  setSelectedPaid={setSelectedPaid}
                  handleDelete={() => deleteModel(row.id)}
                />
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getCollectionList}
                count={9}
                status={status}
                data={collection}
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
    </>
  );
};

export default function CollectionPaidList({
  orgId,
  session,
  studentId,
  academicId,
  classId,
  divisionId,
}: CollectionPaidProps) {
  const router = useRouter();
  const isMain: any = router?.pathname === "/fee/paid";
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const collection = useSelector((state: any) => state.feePaidStoreList.data);
  const academics = useSelector((state: any) => state.academicStoreList.data);
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const page = useSelector((state: any) => state.feePaidStoreList.page);
  const count = useSelector((state: any) => state.feePaidStoreList.count);
  const search = useSelector((state: any) => state.feePaidStoreList.search);
  const status = useSelector((state: any) => state.feePaidStoreList.status);
  const [selectedPaid, setSelectedPaid] = useState<any>([]);
  const [isFilter, setIsFilter] = useState(false);
  const [academicOgId, setAcademicId] = useState<any>(session?.academicId);
  const [classOgId, setClassId] = useState("");
  const [divisionOgId, setDivisionId] = useState("");
  const [studentOgId, setStudentId] = useState<any>({});
  const [studentAllId, setStudentAllId] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [tabs, setTabs] = useState(0);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  const [deleteModalState, setDeleteModalState] = useState<CollectionPaidModal>(
    {
      isOpenDelete: false,
      titleDelete: "",
      body: "",
      btnTxt: "",
      cancelTxt: "",
      handleSubmit: () => {},
    }
  );
  const [changeAcademicModalState, setChangeAcademicModalState] =
    useState<DeleteModal>({
      isOpenDelete: false,
      titleDelete: "",
      body: "",
      btnTxt: "",
      cancelTxt: "",
      handleSubmit: () => {},
    });

  const studentName =
    students &&
    students?.find(
      (row: any) =>
        row?.id ===
        (studentId
          ? studentId
          : studentOgId && Object.keys(studentOgId).length > 0
          ? studentOgId.id
          : studentAllId?.id)
    )?.name;

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
  };

  const openCollection = () => {
    const selectedPaidIds =
      selectedPaid && selectedPaid?.map((row: any) => row.id).join(",");
    dispatch(
      fetchReport({
        session,
        id: selectedPaidIds,
        studentId: studentId
          ? studentId
          : studentOgId && Object.keys(studentOgId).length > 0
          ? studentOgId.id
          : studentAllId?.id,
      })
    );
    setModalState({
      title: "Report",
      isOpen: true,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
    });
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const isCheckedStatement = useCallback(
    () =>
      selectedPaid?.length === collection?.length && selectedPaid?.length > 0,
    [selectedPaid]
  );

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getCollectionList();
  };

  const handleAllStatement = () => {
    if (isCheckedStatement()) {
      setSelectedPaid([]);
    } else {
      setSelectedPaid(collection);
    }
  };

  const handleChangeAcademic = (id: any) => {
    setChangeAcademicModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to change current academic year?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => {
        setAcademicId(id);
        setChangeAcademicModalState({
          ...changeAcademicModalState,
          isOpenDelete: false,
        });
      },
    });
  };

  const getAcademicList = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId,
        divisionId: divisionOgId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getAllStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: "",
        divisionId: "",
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getClassList = () => {
    dispatch(fetchClassList({ session, orgId, academicId: academicOgId }));
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId: classOgId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getCollectionList = () => {
    dispatch(
      fetchFeePaidList({
        session,
        orgId,
        studentId: studentId
          ? studentId
          : studentOgId && Object.keys(studentOgId).length > 0
          ? studentOgId.id
          : studentAllId?.id,
      })
    );
  };

  useEffect(() => {
    getAcademicList();
  }, []);

  useEffect(() => {
    if (!academicOgId) {
      getAllStudentList();
    }
  }, [search]);

  useEffect(() => {
    getAcademicList();
  }, []);

  useEffect(() => {
    if (academicOgId) {
      getClassList();
    }
  }, [academicOgId]);

  useEffect(() => {
    if (classOgId) {
      getBatchList();
    }
  }, [classOgId]);

  useEffect(() => {
    if (divisionOgId) {
      getStudentList();
    }
  }, [divisionOgId, search]);

  useEffect(() => {
    getCollectionList();
  }, [search, page]);

  const deleteModel = (receiptId: string) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this paid details?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: (data: any) => deletePaidDetails(receiptId, data),
    });
  };

  const deletePaidDetails = async (receiptId: string, data: any) => {
    try {
      const api = new DeletePaidDetails(
        receiptId,
        studentId
          ? studentId
          : studentOgId && Object.keys(studentOgId).length > 0
          ? studentOgId.id
          : studentAllId?.id
      );
      api.input(data.remark);
      const response = await api.fetch(session);
      if (response.success) {
        getCollectionList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the paid details");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the paid details");
    }
  };

  return (
    <>
      <div className={!isMain ? "p-5  pt-0  overflow-hidden" : ""}>
        {isMain && (
          <RemoteMiniHeader
            handleSearch={(value: string) => {
              dispatch(searchforlist(value));
            }}
            Icon={PlaylistAdd}
            isButton={true}
            title="Paid Details"
            searchTitle=""
            filter={isFilter}
            handleFilter={handleFilter}
            handleApplyFilter={handleApplyFilter}
            filterChildren={
              <>
                <TextField
                  name="academy"
                  variant="outlined"
                  select
                  label="Academic"
                  value={academicOgId ?? ""}
                  defaultValue={session?.academicId}
                  onChange={(e: any) => {
                    setStudentAllId([]);
                    handleChangeAcademic(e.target.value);
                  }}
                  fullWidth
                  className="common-input tw-filter-input"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Academic</em>
                  </MenuItem>
                  {academics?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row?.id}>
                      {row?.startYear} - {row?.endYear}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  name="class"
                  variant="outlined"
                  select
                  label="Class"
                  value={classOgId ?? ""}
                  disabled={!academicOgId}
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
                  value={divisionOgId ?? ""}
                  disabled={!classOgId}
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
                  options={students || []}
                  getOptionLabel={(option) => option.name || ""}
                  onChange={(_event, newValue) => {
                    setStudentAllId([]);
                    setStudentId(newValue);
                  }}
                  value={studentOgId || null}
                  onInputChange={(_event, value) => {
                    dispatch(studentSearchList(value));
                  }}
                  filterOptions={(options, { inputValue }) =>
                    options.filter((option) =>
                      option.name
                        .toLowerCase()
                        .includes(inputValue.toLowerCase())
                    )
                  }
                  disabled={!divisionOgId}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <div>
                        <strong>{option.name}</strong>
                        <br />
                        <span>Adm. No: {option.admission}</span>
                      </div>
                    </li>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="student"
                      variant="outlined"
                      label="Student"
                      fullWidth
                      className="common-input tw-filter-input"
                      size="small"
                    />
                  )}
                />
                <div className="flex w-full items-center justify-between">
                  <div className="bg-gray-100 h-[1px] w-full"></div>
                  <p className="mx-2">OR</p>
                  <div className="bg-gray-100 h-[1px] w-full"></div>
                </div>
                <Autocomplete
                  options={students || []}
                  open={open}
                  onOpen={() => {
                    // setAcademicId("");
                    setClassId("");
                    setDivisionId("");
                    setStudentId({});
                    setOpen(true);
                    getAllStudentList();
                  }}
                  onClose={() => {
                    setOpen(false);
                  }}
                  getOptionLabel={(option) => option.name || ""}
                  onChange={(_event, newValue) => {
                    setStudentAllId(newValue);
                  }}
                  value={studentAllId || null}
                  onInputChange={(_event, value) => {
                    dispatch(studentSearchList(value));
                  }}
                  filterOptions={(options, { inputValue }) =>
                    options.filter((option) =>
                      option.name
                        .toLowerCase()
                        .includes(inputValue.toLowerCase())
                    )
                  }
                  renderOption={(props, option) => (
                    <li {...props}>
                      <div>
                        <strong>{option.name}</strong>
                        <br />
                        <span>Adm. No: {option.admission}</span>
                        <br />
                        <span>Class: {option.class}</span>
                        <br />
                        <span>Division: {option.batch ?? "--"}</span>
                      </div>
                    </li>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="student"
                      variant="outlined"
                      label="Student"
                      fullWidth
                      className="common-input tw-filter-input !mt-3"
                      size="small"
                    />
                  )}
                />
              </>
            }
          />
        )}
        {isMain ? (
          <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tabs
                value={tabs}
                onChange={handleChange}
                TabIndicatorProps={{
                  sx: {
                    backgroundColor: "#0d9c82",
                  },
                }}
                variant="scrollable"
                scrollButtons
                aria-label="visible arrows tabs example"
              >
                {Menu?.map((row: any, index: number) => {
                  const Icon = row.icon;
                  return (
                    <Tab
                      key={index}
                      sx={{
                        textTransform: "none",
                        color: tabs === index ? "#0d9c82" : "black",
                        "&.Mui-selected": {
                          color: "#0d9c82",
                        },
                        paddingBottom: "0px",
                      }}
                      label={
                        <CustomTabLabel
                          icon2={Icon ? <Icon /> : null}
                          label={row?.name}
                        />
                      }
                      {...a11yProps(index)}
                    />
                  );
                })}
              </Tabs>
            </Box>
            <CustomTabs value={tabs} isView={true} index={0}>
              <CollectListContainer
                isMain={isMain}
                selectedPaid={selectedPaid}
                openCollection={openCollection}
                isCheckedStatement={isCheckedStatement}
                handleAllStatement={handleAllStatement}
                getCollectionList={getCollectionList}
                collection={collection}
                setSelectedPaid={setSelectedPaid}
                count={count}
                handleChangePage={handleChangePage}
                rowsPerPage={rowsPerPage}
                page={page}
                deleteModel={deleteModel}
                studentName={studentName}
                handleFilter={handleFilter}
              />
            </CustomTabs>
            <CustomTabs value={tabs} isView={true} index={1}>
              <DeletedReceiptsList
                studentId={
                  studentId
                    ? studentId
                    : studentOgId && Object.keys(studentOgId).length > 0
                    ? studentOgId.id
                    : studentAllId?.id
                }
                orgId={orgId}
                session={session}
                academicId={academicOgId}
                classId={classOgId}
                divisionId={divisionOgId}
              />
            </CustomTabs>
          </Box>
        ) : (
          <CollectListContainer
            isMain={isMain}
            selectedPaid={selectedPaid}
            openCollection={openCollection}
            isCheckedStatement={isCheckedStatement}
            handleAllStatement={handleAllStatement}
            getCollectionList={getCollectionList}
            collection={collection}
            setSelectedPaid={setSelectedPaid}
            count={count}
            handleChangePage={handleChangePage}
            rowsPerPage={rowsPerPage}
            page={page}
            deleteModel={deleteModel}
            studentName={studentName}
            handleFilter={handleFilter}
          />
        )}

        <RemoteModal
          open={deleteModalState.isOpenDelete}
          handleClose={() =>
            setDeleteModalState({ ...deleteModalState, isOpenDelete: false })
          }
          modalTitle={deleteModalState.titleDelete}
          width={"xs"}
          modalBody={
            <DeletePaidDetailsForm
              handleClose={() =>
                setDeleteModalState({
                  ...deleteModalState,
                  isOpenDelete: false,
                })
              }
              handleDelete={deleteModalState.handleSubmit}
            />
          }
        />

        <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={`Fee Report`}
          width={"md"}
          modalBody={<CollectionReport />}
        />
      </div>
    </>
  );
}
