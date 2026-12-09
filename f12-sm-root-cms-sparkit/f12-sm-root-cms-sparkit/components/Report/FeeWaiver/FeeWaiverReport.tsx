import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import { Download, ReceiptLongOutlined, Search } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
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
import {
  changepage,
  fetchFeeWaiverReport,
} from "@/redux/slice/report/feeWaiverSliceReport";
import { transformDataKeys } from "@/components/Utilities/report";
import { fetchSocialList } from "@/redux/slice/other/socialListSlice";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";

export default function FeeWaiverReport({ orgId, session }: any) {
  const dispatch = useDispatch<any>();
  const mainType = "feewaiver";
  const social = useSelector((state: any) => state.socialStoreList.data);
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const page = useSelector((state: any) => state.feeWaiverStoreReportList.page);
  const report = useSelector(
    (state: any) => state.feeWaiverStoreReportList.data
  );
  const count = useSelector(
    (state: any) => state.feeWaiverStoreReportList.count
  );
  const status = useSelector(
    (state: any) => state.feeWaiverStoreReportList.status
  );
  const [limit, setLimit] = useState(20);
  const [feeWaiverId, setFeeWaiverId] = useState("");
  const [feeCategoryId, setfeeCategoryId] = useState("");
  const [subfeeCategoryId, setSubfeeCategory] = useState("");
  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const mainCategory = category?.find(
    (row: any) => row?.id === feeCategoryId
  )?.name;
  const mainSubcategory = subcategory?.find(
    (row: any) => row?.id === subfeeCategoryId
  )?.name;

  const exportToExcel = async () => {
    const transformedData = transformDataKeys(report);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data");
    // header format
    const headerText = `Spark IT / Fee Waiver Report / ${mainCategory} / ${mainSubcategory} `;
    const headerRow = worksheet.addRow([headerText]);
    worksheet.mergeCells(
      `A1:${String.fromCharCode(64 + Object.keys(transformedData[0]).length)}1`
    );
    headerRow.getCell(1).alignment = { horizontal: "center" };
    headerRow.getCell(1).font = { bold: true, size: 12 };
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
    saveAs(blob, `feeWaiver-report_${timestamp}.xlsx`);
  };

  const getReport = () => {
    dispatch(
      fetchFeeWaiverReport({
        session,
        orgId,
        limit,
        feeWaiverId,
        feeCategoryId,
        subfeeCategoryId,
      })
    );
  };

  const getSocialList = () => {
    dispatch(
      fetchSocialList({
        session,
        orgId,
        type: mainType,
        limit: 100,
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
    getSocialList();
    getCategoryList();
  }, []);

  useEffect(() => {
    if (feeCategoryId) {
      getSubCategoryList();
    }
  }, [feeCategoryId]);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="FeeWaiver Report"
        Icon={ReceiptLongOutlined}
        buttonTitle="Add"
        searchTitle=""
      />

      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
              <div className="flex">
                <div className="h-full flex w-full ">
                  <TextField
                    name="feeWaiver"
                    variant="outlined"
                    select
                    label="Fee Waiver Category *"
                    value={feeWaiverId ?? ""}
                    onChange={(e: any) => setFeeWaiverId(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-1"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">
                        Select Fee Waiver Category
                      </em>
                    </MenuItem>
                    {social?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    name="feeCategory"
                    variant="outlined"
                    select
                    label="Fee Category *"
                    value={feeCategoryId ?? ""}
                    onChange={(e: any) => setfeeCategoryId(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-1"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Fee Category</em>
                    </MenuItem>
                    {category?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    name="subfeeCategory"
                    variant="outlined"
                    select
                    disabled={!feeCategoryId}
                    label="Subfee Category *"
                    value={subfeeCategoryId ?? ""}
                    onChange={(e: any) => setSubfeeCategory(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-1"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Subfee Category</em>
                    </MenuItem>
                    {subcategory?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    sx={{
                      textTransform: "none",
                    }}
                    onClick={() => {
                      if (feeWaiverId && feeCategoryId && subfeeCategoryId) {
                        getReport();
                      }
                    }}
                    color="primary"
                    className={` ${
                      feeWaiverId && feeCategoryId && subfeeCategoryId
                        ? " from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                        : "from-[#a2a2a2] to-[#a2a2a2] hover:from-[#a2a2a2] hover:to-[#a2a2a2]"
                    }
                    !ml-[5px]  bg-gradient-to-r !text-white p-3 !px-[30px]  shadow-sm `}
                  >
                    {false ? (
                      <CircularProgress size={20} style={{ color: "white" }} />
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
                      <CircularProgress size={20} style={{ color: "white" }} />
                    ) : (
                      <>
                        {" "}
                        <Download className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                        Export
                      </>
                    )}
                  </Button>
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
                  <TableCell style={{ minWidth: "150px" }}>Unique Id</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Admission No.
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Roll No.</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Class</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Student Name
                  </TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Fee Waiver
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Guardian</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <TableRow key={row.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{row.uniqueId ?? "--"}</TableCell>
                      <TableCell>{row.admissionNo ?? "--"}</TableCell>
                      <TableCell>{row.rollNo ?? "--"}</TableCell>
                      <TableCell>
                        {row.class ?? "--"} / {row.division ?? "--"}
                      </TableCell>
                      <TableCell>{row.student ?? "--"}</TableCell>
                      <TableCell>{row.gender ?? "--"}</TableCell>
                      <TableCell>{row.feeWaiverCategory ?? "--"}</TableCell>
                      <TableCell>
                        {row.guardianName ?? "-- "} /{" "}
                        {row.guardianPhoneNumber ?? "-- "}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={9}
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
