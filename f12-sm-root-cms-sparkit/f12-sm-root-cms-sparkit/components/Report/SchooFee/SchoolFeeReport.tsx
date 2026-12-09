import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import {
  Category,
  Download,
  Search,
  Summarize,
  TravelExplore,
} from "@mui/icons-material";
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
  TablePagination,
  TableRow,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

import { timestamp, transformDataKeys } from "@/components/Utilities/report";
import { toast } from "react-toastify";
import {
  cleandata,
  fetchSchoolReport,
} from "@/redux/slice/report/schoolSliceReport";

export default function SchoolFeeReport({ orgId, session }: any) {
  const dispatch = useDispatch<any>();
  const page = useSelector((state: any) => state.schoolStoreReportList.page);
  const report = useSelector((state: any) => state.schoolStoreReportList.data);
  const count = useSelector((state: any) => state.schoolStoreReportList.count);
  const status = useSelector(
    (state: any) => state.schoolStoreReportList.status
  );
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [limit, setLimit] = useState(20);
  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    // dispatch(changepage(newPage + 1));
  };

  const exportToExcel = async () => {
    const transformedData = transformDataKeys(report);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data");
    // header format
    const headerText = `Spark IT / School Fee Register / Start Date : ${startDate} - End Date : ${endDate} `;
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
    saveAs(blob, `school-wise-due-report_${timestamp}.xlsx`);
  };

  const getReport = () => {
    dispatch(fetchSchoolReport({ session, orgId, limit, startDate, endDate }));
  };

  useEffect(() => {
    dispatch(cleandata());
  }, []);

  return (
    <>
      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
              <div className="flex">
                <div className="h-full flex w-[60%]">
                  <TextField
                    name="startDate"
                    variant="outlined"
                    type="date"
                    label="Start Date *"
                    value={startDate ?? ""}
                    onChange={(e: any) => setStartDate(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-2"
                    size="small"
                    InputLabelProps={{
                      shrink: true,
                    }}
                  />
                  <TextField
                    name="endDate"
                    variant="outlined"
                    type="date"
                    label="End Date *"
                    value={endDate ?? ""}
                    onChange={(e: any) => setEndDate(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-2"
                    size="small"
                    InputLabelProps={{
                      shrink: true,
                    }}
                  />
                  <Button
                    sx={{
                      textTransform: "none",
                    }}
                    onClick={() => {
                      if (startDate && endDate) {
                        getReport();
                      }
                    }}
                    color="primary"
                    className={` ${
                      startDate && endDate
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
                  <TableCell style={{ minWidth: "150px" }}>Class</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Student Name
                  </TableCell>
                  <TableCell style={{ minWidth: "200px" }}>
                    Fee Waiver Category
                  </TableCell>
                  <TableCell>Receipt</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Fine
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Reduction
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Amount
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Paid Amount
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Paid Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <TableRow key={row.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{row.uniqueId ?? "--"}</TableCell>
                      <TableCell>{row.admissioNo ?? "--"}</TableCell>
                      <TableCell>
                        {row.class ?? "--"} / {row.division ?? "--"}
                      </TableCell>
                      <TableCell>{row.studentName ?? "--"}</TableCell>
                      <TableCell>{row.feeWaiverCategory ?? "--"}</TableCell>
                      <TableCell>{row.receipt ?? "-- "}</TableCell>
                      <TableCell>{row.totalFine ?? "-- "}</TableCell>
                      <TableCell>{row.totalReduction ?? "-- "}</TableCell>
                      <TableCell>{row.totalAmount ?? "-- "}</TableCell>
                      <TableCell>{row.paidAmount ?? "-- "}</TableCell>
                      <TableCell>{row.paidDate ?? "-- "}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={12}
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
