import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import { AddCard, Category, Download, Search } from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { changepage } from "@/redux/slice/report/divisionSliceReport";
import { transformDataKeys } from "@/components/Utilities/report";
import { motion } from "framer-motion";
import { fetchDateDueWiseReport } from "@/redux/slice/report/dateWiseDueSliceReport";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { fetchCategoryWiseDueReport } from "@/redux/slice/report/categoryWiseDueSliceReport";
import SubcategoryId from "@/pages/fee/category/[categoryId]/[subcategoryId]";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { fetchSubCategoryWiseDueReport } from "@/redux/slice/report/subCategoryWiseDueSliceReport";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function FeeDueReport({ orgId, session }: any) {
  const [template, setTemplate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [limit, setLimit] = useState(20);
  const dispatch = useDispatch<any>();
  const [reportFor, setReportFor] = useState("date_wise_due");

  const [classIds, setClassId] = useState<any>([]);
  const [divisionIds, setDivisionId] = useState<any>([]);
  const [feeCategoryId, setFeeCategory] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [open, setOpen] = useState(false);
  const [openDivision, setOpenDivision] = useState(false);

  const category = useSelector((state: any) => state.categoryStoreList.data);

  const subCategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );

  const dateWiseDueStoreReportList = useSelector(
    (state: any) => state.dateWiseDueReportStoreList
  );

  const categoryWiseDueStoreReportList = useSelector(
    (state: any) => state.categoryWiseDueReportStoreList
  );

  const subCategoryWiseDueStoreReportList = useSelector(
    (state: any) => state.subCategoryWiseDueReportStoreList
  );

  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);

  const report =
    reportFor === "date_wise_due"
      ? dateWiseDueStoreReportList.data
      : reportFor === "category_wise_due"
      ? categoryWiseDueStoreReportList.data
      : reportFor === "subcategory_wise_due"
      ? subCategoryWiseDueStoreReportList.data
      : [];

  const count =
    reportFor === "date_wise_due"
      ? dateWiseDueStoreReportList.count
      : reportFor === "category_wise_due"
      ? categoryWiseDueStoreReportList.count
      : reportFor === "subcategory_wise_due"
      ? subCategoryWiseDueStoreReportList.count
      : 0;

  const status =
    reportFor === "date_wise_due"
      ? dateWiseDueStoreReportList.status
      : reportFor === "category_wise_due"
      ? categoryWiseDueStoreReportList.status
      : reportFor === "subcategory_wise_due"
      ? subCategoryWiseDueStoreReportList.status
      : "";

  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const exportToExcel = async () => {
    const transformedData = transformDataKeys(report);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data");
    const className = classes?.find(
      (row: any) => row?.id === classIds
    )?.className;
    const divisionName = batch?.find(
      (row: any) => row?.id === divisionIds
    )?.name;
    const categoryName = category?.find(
      (row: any) => row?.id === feeCategoryId
    )?.name;
    const subcategoryName = subCategory?.find(
      (row: any) => row?.id === subCategoryId
    )?.name;
    const reportForFormatted = reportFor
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^./, (s) => s.toUpperCase());
    // header format
    const isCategory = reportFor === "category_wise_due";
    const isSubCategory = reportFor === "subcategory_wise_due";
    const headerText = `Spark IT / Fee Due Report / Class : ${className} - ${divisionName} / Report For ${reportForFormatted} / Due Date : ${dueDate} ${
      isCategory ? `/ Category : ${categoryName}` : ""
    } ${isSubCategory ? `/ Subcategory : ${subcategoryName}` : ""}`;
    const headerRow = worksheet.addRow([headerText]);
    worksheet.mergeCells(
      `A1:${String.fromCharCode(64 + Object.keys(transformedData[0]).length)}1`
    );
    headerRow.getCell(1).alignment = { horizontal: "center" };
    headerRow.getCell(1).font = { bold: true, size: 10 };
    const headers = Object.keys(transformedData[0]);
    const dataHeaderRow = worksheet.addRow(headers);
    dataHeaderRow.eachCell((cell) => (cell.font = { bold: true }));
    // header format
    transformedData.forEach((data: any) =>
      worksheet.addRow(Object.values(data))
    );
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const timestamp = new Date().toISOString().replace(/[-T:\.Z]/g, "");
    saveAs(blob, `${reportFor}-${timestamp}-report.xlsx`);
  };

  const getReport = () => {
    const classID = classIds?.map((row: any) => row?.id)?.join(",");
    const divisionID =
      classIds.length > 1
        ? undefined
        : divisionIds?.map((row: any) => row?.id)?.join(",");

    if (reportFor === "date_wise_due") {
      if (!dueDate) {
        return;
      }
      dispatch(
        fetchDateDueWiseReport({
          session,
          limit,
          dueDate,
          classId: classID,
          divisionId: divisionID,
        })
      );
    } else if (reportFor === "category_wise_due") {
      if (!dueDate && !feeCategoryId) {
        return;
      }
      dispatch(
        fetchCategoryWiseDueReport({
          session,
          limit,
          dueDate,
          classId: classID,
          divisionId: divisionID,
          feeCategory: feeCategoryId,
        })
      );
    } else if (reportFor === "subcategory_wise_due") {
      if (!dueDate && !feeCategoryId && !subCategoryId) {
        return;
      }
      dispatch(
        fetchSubCategoryWiseDueReport({
          session,
          limit,
          dueDate,
          classId: "",
          //SclassId,
          divisionId: "",
          feeCategory: feeCategoryId,
          subCategoryId,
        })
      );
    }
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({ session, orgId, academicId: session?.academicId })
    );
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId: classIds[0].id ?? "",
        // classId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getSubCategoryList = () => {
    dispatch(
      fetchSubCategoryList({ session, orgId, categoryId: feeCategoryId })
    );
  };

  useEffect(() => {
    getClassList();
  }, []);

  useEffect(() => {
    getCategoryList();
  }, []);

  useEffect(() => {
    if (classIds.length === 1) {
      getBatchList();
    }
  }, [classIds]);

  useEffect(() => {
    if (feeCategoryId) {
      getSubCategoryList();
    }
  }, [feeCategoryId]);

  const handleChangeClass = (event: any, newValue: any) => {
    setClassId(newValue);
    // if (classIds.length > 1) {
    setDivisionId([]);
    //}
  };

  const handleChangeDivision = (event: any, newValue: any) => {
    setDivisionId(newValue);
  };

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Fee Due Report"
        Icon={AddCard}
        buttonTitle="Add"
        searchTitle=""
      />

      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
              <div className="flex">
                <div className={`w-[100%] h-full flex `}>
                  <Grid container spacing={1}>
                    <Grid xs={12} sm={3} md={3} item>
                      <TextField
                        name="reportFor"
                        variant="outlined"
                        select
                        label="Report For *"
                        value={reportFor ?? ""}
                        onChange={(e) => setReportFor(e.target.value)}
                        fullWidth
                        className="common-promotion-input"
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select</em>
                        </MenuItem>
                        <MenuItem value={"date_wise_due"}>Date Wise</MenuItem>
                        <MenuItem value={"category_wise_due"}>
                          Category Wise
                        </MenuItem>
                        <MenuItem value={"subcategory_wise_due"}>
                          Sub Category Wise
                        </MenuItem>
                      </TextField>
                    </Grid>

                    <Grid xs={12} sm={3} md={3} item>
                      <TextField
                        name="date"
                        variant="outlined"
                        type="date"
                        label="Due Date *"
                        value={dueDate ?? ""}
                        onChange={(e: any) => setDueDate(e.target.value)}
                        fullWidth
                        className="common-promotion-input"
                        size="small"
                        InputLabelProps={{
                          shrink: true,
                        }}
                      />
                    </Grid>

                    {(reportFor === "date_wise_due" ||
                      reportFor === "category_wise_due") && (
                      <Grid xs={12} sm={3} md={3} item>
                        <motion.div
                          variants={formAnimationVariants}
                          initial="hidden"
                          animate="visible"
                          transition={{ ...transition, delay: 0.1 }}
                          style={{ width: "100%" }}
                        >
                          <Autocomplete
                            options={classes}
                            multiple
                            fullWidth
                            open={open}
                            onOpen={() => setOpen(true)}
                            onClose={() => setOpen(false)}
                            disabled={!dueDate}
                            getOptionLabel={(option: any) =>
                              option.className || ""
                            }
                            onChange={handleChangeClass}
                            value={classIds}
                            renderOption={(props, option: any) => (
                              <li {...props}>
                                <p>{option.className}</p>
                              </li>
                            )}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                name="class"
                                variant="outlined"
                                label="Class *"
                                fullWidth
                                className="common-export-input tw-filter-input "
                                size="small"
                              />
                            )}
                          />
                        </motion.div>
                      </Grid>
                    )}

                    {(reportFor === "date_wise_due" ||
                      reportFor === "category_wise_due") &&
                      classIds.length <= 1 && (
                        <Grid xs={12} sm={3} md={3} item>
                          <motion.div
                            variants={formAnimationVariants}
                            initial="hidden"
                            animate="visible"
                            transition={{ ...transition, delay: 0.1 }}
                            style={{ width: "100%" }}
                          >
                            <Autocomplete
                              options={batch}
                              multiple
                              fullWidth
                              open={openDivision}
                              onOpen={() => setOpenDivision(true)}
                              onClose={() => setOpenDivision(false)}
                              disabled={!(classIds.length == 1)}
                              getOptionLabel={(option: any) =>
                                option.name || ""
                              }
                              onChange={handleChangeDivision}
                              value={divisionIds}
                              renderOption={(props, option: any) => (
                                <li {...props}>
                                  <p>{option.name}</p>
                                </li>
                              )}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  name="division"
                                  variant="outlined"
                                  label="Division *"
                                  fullWidth
                                  className="common-export-input tw-filter-input "
                                  size="small"
                                />
                              )}
                            />
                            {/* <TextField
                              name="division"
                              variant="outlined"
                              select
                              label="Division *"
                              disabled={!classIds}
                              value={divisionIds ?? ""}
                              onChange={(e: any) =>
                                setDivisionId(e.target.value)
                              }
                              fullWidth
                              className="common-promotion-input"
                              size="small"
                            >
                              <MenuItem value="">
                                <em className="text-gray-400">
                                  Select Division
                                </em>
                              </MenuItem>
                              {batch?.map((row: any, index: number) => (
                                <MenuItem key={index} value={row?.id}>
                                  {row?.name}
                                </MenuItem>
                              ))}
                            </TextField> */}
                          </motion.div>
                        </Grid>
                      )}

                    {(reportFor === "category_wise_due" ||
                      reportFor === "subcategory_wise_due") && (
                      <Grid xs={12} sm={3} md={3} item>
                        <motion.div
                          variants={formAnimationVariants}
                          initial="hidden"
                          animate="visible"
                          transition={{ ...transition, delay: 0.1 }}
                          style={{ width: "100%" }}
                        >
                          <TextField
                            name="feeCategoryId"
                            variant="outlined"
                            label="Category *"
                            select
                            value={feeCategoryId ?? ""}
                            onChange={(e: any) =>
                              setFeeCategory(e.target.value)
                            }
                            fullWidth
                            className="common-promotion-input"
                            size="small"
                          >
                            <MenuItem value="">
                              <em className="text-gray-400">Select Category</em>
                            </MenuItem>
                            {category?.map((row: any, index: number) => (
                              <MenuItem key={index} value={row.id}>
                                {row.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        </motion.div>
                      </Grid>
                    )}

                    <Grid xs={12} sm={3} md={3} item>
                      {reportFor === "subcategory_wise_due" && (
                        <motion.div
                          variants={formAnimationVariants}
                          initial="hidden"
                          animate="visible"
                          transition={{ ...transition, delay: 0.1 }}
                          style={{ width: "100%" }}
                        >
                          <TextField
                            name="feeCategoryId"
                            variant="outlined"
                            label="Sub Category *"
                            select
                            disabled={!feeCategoryId}
                            value={subCategoryId ?? ""}
                            onChange={(e: any) =>
                              setSubCategoryId(e.target.value)
                            }
                            fullWidth
                            className="common-promotion-input "
                            size="small"
                          >
                            <MenuItem value="">
                              <em className="text-gray-400">Select Category</em>
                            </MenuItem>
                            {subCategory?.map((row: any, index: number) => (
                              <MenuItem key={index} value={row.id}>
                                {row.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        </motion.div>
                      )}
                    </Grid>

                    <Grid xs={12} sm={12} md={12} item>
                      <div className="flex justify-end">
                        <Button
                          sx={{
                            textTransform: "none",
                          }}
                          onClick={() => {
                            if (
                              reportFor === "date_wise_due"
                                ? reportFor &&
                                  dueDate &&
                                  classIds &&
                                  divisionIds
                                : reportFor === "category_wise_due"
                                ? reportFor &&
                                  dueDate &&
                                  classIds &&
                                  divisionIds &&
                                  feeCategoryId
                                : reportFor &&
                                  dueDate &&
                                  feeCategoryId &&
                                  subCategoryId
                            ) {
                              getReport();
                            }
                          }}
                          color="primary"
                          className={` ${
                            (
                              reportFor === "date_wise_due"
                                ? reportFor &&
                                  dueDate &&
                                  classIds &&
                                  divisionIds
                                : reportFor === "category_wise_due"
                                ? reportFor &&
                                  dueDate &&
                                  classIds &&
                                  divisionIds &&
                                  feeCategoryId
                                : reportFor &&
                                  dueDate &&
                                  feeCategoryId &&
                                  subCategoryId
                            )
                              ? " from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                              : "from-[#a2a2a2] to-[#a2a2a2] hover:from-[#a2a2a2] hover:to-[#a2a2a2]"
                          }
                          !ml-[5px]  bg-gradient-to-r !text-white p-3 !px-[30px]  shadow-sm `}
                        >
                          {false ? (
                            <CircularProgress
                              size={20}
                              style={{ color: "white" }}
                            />
                          ) : (
                            <>
                              {" "}
                              <Search className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 " />
                            </>
                          )}
                        </Button>

                        <Button
                          sx={{
                            textTransform: "none",
                          }}
                          onClick={() => {
                            if (report?.length > 0) {
                              exportToExcel();
                            }
                          }}
                          color="primary"
                          className={`!ml-[5px] bg-gradient-to-r ${
                            report?.length > 0
                              ? " from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                              : "from-[#a2a2a2] to-[#a2a2a2] hover:from-[#a2a2a2] hover:to-[#a2a2a2]"
                          }   !text-white p-3 !px-[40px]  shadow-sm `}
                        >
                          {false ? (
                            <CircularProgress
                              size={20}
                              style={{ color: "white" }}
                            />
                          ) : (
                            <>
                              {" "}
                              <Download className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                              Export
                            </>
                          )}
                        </Button>
                      </div>
                    </Grid>
                  </Grid>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <TableContainer>
            <Table aria-label="customized table">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Student Name
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Reg No</TableCell>
                  <TableCell>Guardian Name</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Guardian Phone
                  </TableCell>
                  {/* <TableCell>Due Amount</TableCell>
                  <TableCell>Fine</TableCell> */}
                  <TableCell>Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <TableRow key={row.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{row.studentName ?? "--"}</TableCell>
                      <TableCell>{row.regNo ?? "--"}</TableCell>
                      <TableCell>{row.guardianName ?? "--"}</TableCell>
                      <TableCell>{row.guardianPhone ?? "--"}</TableCell>
                      {/* <TableCell>{row.dueAmount ?? 0}</TableCell>
                      <TableCell>{row?.fineAmount ?? 0}</TableCell> */}
                      <TableCell>{row?.total ?? 0}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={
                      template === "cash" || template === "paymentModeWise"
                        ? 8
                        : 12
                    }
                    status={status}
                    data={null}
                  />
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {/* <TablePagination component="div"
            className={"tw-pagination"}
            count={count ?? 0}
            page={page ? page - 1 : 0}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[]}
          /> */}
        </div>
      </Box>
    </>
  );
}
