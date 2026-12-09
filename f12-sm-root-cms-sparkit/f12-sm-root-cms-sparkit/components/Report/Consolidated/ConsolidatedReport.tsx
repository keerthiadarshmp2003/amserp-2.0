import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import { Category, Download, Print, Search } from "@mui/icons-material";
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
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { changepage } from "@/redux/slice/report/divisionSliceReport";
import { timestamp, transformDataKeys } from "@/components/Utilities/report";
import { fetchCashReport } from "@/redux/slice/report/cashSliceReport";
import { fetchPaymentModeWiseReport } from "@/redux/slice/report/paymentModeWiseSliceReport";
import { motion } from "framer-motion";
import { fetchDateWiseReport } from "@/redux/slice/report/dateWiseSliceReport";
import { fetchReceiptWiseReport } from "@/redux/slice/report/receiptWiseReport";
import { fetchCategoryWiseReport } from "@/redux/slice/report/categoryWiseReport";
import { fetchGroupCategoryWiseReport } from "@/redux/slice/report/groupCategoryWiseReport";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function ConsolidatedReport({ orgId, session }: any) {
  const [template, setTemplate] = useState("");
  const [paymentType, setPaymentType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [date, setDate] = useState("");
  const [limit, setLimit] = useState(20);
  const [endDate, setEndDate] = useState("");
  const dispatch = useDispatch<any>();
  const cashStoreReportList = useSelector(
    (state: any) => state.cashStoreReportList
  );
  const paymentModeWiseStoreReportList = useSelector(
    (state: any) => state.paymentModeWiseStoreReportList
  );
  const dateWiseStoreReportList = useSelector(
    (state: any) => state.dateWiseStoreReportList
  );
  const receiptWiseStoreReportList = useSelector(
    (state: any) => state.receiptWiseReportStoreList
  );
  const categoryWiseStoreReportList = useSelector(
    (state: any) => state.categoryWiseReportStoreList
  );
  const groupCategoryWiseStoreReportList = useSelector(
    (state: any) => state.groupCategoryWiseReportStoreList
  );

  const report =
    paymentType === ""
      ? []
      : template === "cashierWise"
      ? cashStoreReportList.data
      : template === "paymentModeWise"
      ? paymentModeWiseStoreReportList.data
      : template === "dateWise"
      ? dateWiseStoreReportList.data
      : template === "receipt"
      ? receiptWiseStoreReportList.data
      : template === "categoryWise"
      ? categoryWiseStoreReportList.data
      : template === "groupCategoryWise"
      ? groupCategoryWiseStoreReportList.data
      : [];

  const count =
    template === "cashierWise"
      ? cashStoreReportList.count
      : template === "paymentModeWise"
      ? paymentModeWiseStoreReportList.count
      : template === "dateWise"
      ? dateWiseStoreReportList.count
      : template === "receipt"
      ? receiptWiseStoreReportList.count
      : template === "categoryWise"
      ? categoryWiseStoreReportList.count
      : template === "groupCategoryWise"
      ? groupCategoryWiseStoreReportList.count
      : 0;

  const status =
    template === "cashierWise"
      ? cashStoreReportList.status
      : template === "paymentModeWise"
      ? paymentModeWiseStoreReportList.status
      : template === "dateWise"
      ? dateWiseStoreReportList.status
      : template === "receipt"
      ? receiptWiseStoreReportList.status
      : template === "categoryWise"
      ? categoryWiseStoreReportList.status
      : template === "groupCategoryWise"
      ? groupCategoryWiseStoreReportList.status
      : "";

  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const templateFormatted = template
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (s) => s.toUpperCase());
  const dateRange =
    startDate && endDate
      ? `Start Date : ${startDate} - End Date : ${endDate}`
      : date;
  const headerText = `Spark IT / ${templateFormatted} / ${paymentType} / ${dateRange}`;

  const exportToExcel = async () => {
    const transformedData = transformDataKeys(report);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data");

    const headerRow = worksheet.addRow([headerText]);
    worksheet.mergeCells(
      `A1:${String.fromCharCode(64 + Object.keys(transformedData[0]).length)}1`
    );
    headerRow.getCell(1).alignment = { horizontal: "center" };
    headerRow.getCell(1).font = { bold: true, size: 12 };

    const headers = Object.keys(transformedData[0]);
    const dataHeaderRow = worksheet.addRow(headers);
    dataHeaderRow.eachCell((cell) => (cell.font = { bold: true }));

    worksheet.columns = headers.map(() => ({ width: 150 / 8.43 }));

    transformedData.forEach((data: any) => {
      const row = worksheet.addRow(Object.values(data));
      if (data?.["Fee Category"] === "Total") {
        row.getCell(2).font = { bold: true };
      }
      if (data?.["Unique Id"] === "Total") {
        row.getCell(2).font = { bold: true };
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const timestamp = new Date().toISOString().replace(/[-T:\.Z]/g, "");
    saveAs(blob, `${template}-report_${timestamp}.xlsx`);
  };

  const printPDF = () => {
    const input: any = document.getElementById("pdf-content");
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, -heightLeft, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${template}-report_${timestamp}.pdf`);
    });
  };

  const getReport = () => {
    if (template === "cashierWise") {
      dispatch(
        fetchCashReport({
          session,
          orgId,
          limit,
          startDate,
          endDate,
          modeOfPay: paymentType,
        })
      );
    } else if (template === "paymentModeWise") {
      dispatch(
        fetchPaymentModeWiseReport({
          session,
          orgId,
          limit,
          startDate,
          endDate,
          modeOfPay: paymentType,
        })
      );
    } else if (template === "dateWise") {
      dispatch(
        fetchDateWiseReport({
          session,
          orgId,
          limit,
          modeOfPay: paymentType,
          date,
        })
      );
    } else if (template === "receipt") {
      dispatch(
        fetchReceiptWiseReport({
          session,
          limit: null,
          startDate,
          endDate,
          methodOfPay: paymentType,
        })
      );
    } else if (template === "categoryWise") {
      dispatch(
        fetchCategoryWiseReport({
          session,
          limit: null,
          startDate,
          endDate,
          methodOfPay: paymentType,
        })
      );
    } else if (template === "groupCategoryWise") {
      dispatch(
        fetchGroupCategoryWiseReport({
          session,
          limit: null,
          startDate,
          endDate,
          methodOfPay: paymentType,
        })
      );
    }
  };

  return (
    <>
      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
              <div className="flex">
                <div className={` w-[100%] h-full flex `}>
                  <TextField
                    name="template"
                    variant="outlined"
                    select
                    label="Template *"
                    value={template ?? ""}
                    onChange={(e: any) => {
                      setTemplate(e.target.value);
                      setStartDate("");
                      setEndDate("");
                      setDate("");
                      setPaymentType("");
                      getReport();
                    }}
                    fullWidth
                    className="common-promotion-input"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Template</em>
                    </MenuItem>
                    <MenuItem value={"cashierWise"}>Cashier Wise</MenuItem>
                    <MenuItem value={"paymentModeWise"}>
                      Payment Mode Wise
                    </MenuItem>
                    <MenuItem value={"dateWise"}>Date Wise</MenuItem>
                    <MenuItem value={"receipt"}>Receipt Wise</MenuItem>
                    <MenuItem value={"categoryWise"}>Category Wise</MenuItem>
                    <MenuItem value={"groupCategoryWise"}>
                      Group Category Wise
                    </MenuItem>
                  </TextField>

                  <TextField
                    name="modeOfPay*"
                    variant="outlined"
                    select
                    label="Mode Of Pay*"
                    value={paymentType ?? ""}
                    onChange={(e: any) => setPaymentType(e.target.value)}
                    fullWidth
                    className="common-promotion-input !mx-1"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Mode of Pay</em>
                    </MenuItem>
                    <MenuItem value={"all"}>All</MenuItem>
                    <MenuItem value={"cash"}>Cash</MenuItem>
                    <MenuItem value={"cheque"}>Cheque</MenuItem>
                    <MenuItem value={"online"}>Online</MenuItem>
                    <MenuItem value={"neft"}>NEFT</MenuItem>
                  </TextField>
                  {template === "dateWise" ? (
                    <TextField
                      name="date"
                      variant="outlined"
                      type="date"
                      label="Date *"
                      value={date ?? ""}
                      onChange={(e: any) => setDate(e.target.value)}
                      fullWidth
                      className="common-promotion-input !mx-1"
                      size="small"
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  ) : (
                    <>
                      <TextField
                        name="startDate"
                        variant="outlined"
                        type="date"
                        label="Start Date *"
                        value={startDate ?? ""}
                        onChange={(e: any) => setStartDate(e.target.value)}
                        fullWidth
                        className="common-promotion-input !mx-1 "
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
                        disabled={!startDate}
                        value={endDate ?? ""}
                        onChange={(e: any) => setEndDate(e.target.value)}
                        fullWidth
                        className="common-promotion-input "
                        size="small"
                        InputLabelProps={{
                          shrink: true,
                        }}
                      />
                    </>
                  )}
                  <Button
                    sx={{
                      textTransform: "none",
                    }}
                    onClick={() => {
                      if (
                        (date?.length > 0 ? date : startDate && endDate) &&
                        paymentType
                      ) {
                        getReport();
                      }
                    }}
                    color="primary"
                    className={` ${
                      (date?.length > 0 ? date : startDate && endDate) &&
                      paymentType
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
                  <Button
                    sx={{
                      textTransform: "none",
                    }}
                    onClick={() => {
                      if (report?.length > 0) {
                        printPDF();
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
                        <Print className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                        Print
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="pdf-content">
          <div className="text-center mb-4">
            <img
              alt="Logo"
              src="/images/logo.png"
              className="w-[100px] height-[100px] absolute top-[245px] left-[270px]"
            />
            <h4 className="text-2xl font-medium mt-2">
              SPARKIT TECHNO SOLUTIONS PVT LTD
            </h4>
            <p className="mt-2 text-gray-600">
              4th Floor, Rema Plaza, S S Kovil Road, Thampanoor, Trivandrum,
              Kerala, India
            </p>
          </div>
          {paymentType && startDate && endDate && (
            <div className="p-6 bg-white  w-full border-[1px]">
              <h1 className="text-[20px] font-bold text-gray-800 flex items-center justify-center gap-2">
                <span className="text-emerald-600 font-medium">
                  Consolidated Fee Report [ {paymentType ?? "--"} ] For the date{" "}
                  {startDate ?? "--"} - {endDate ?? "--"}
                </span>
              </h1>
            </div>
          )}
          <TableContainer>
            <Table aria-label="customized table">
              <TableHead>
                {template === "cashierWise" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Cashier</TableCell>
                    <TableCell>Cash</TableCell>
                    <TableCell>Cheque</TableCell>
                    <TableCell>Online</TableCell>
                    <TableCell>Write-Off</TableCell>
                    <TableCell>Neft</TableCell>
                    <TableCell>Total</TableCell>
                  </TableRow>
                ) : template === "paymentModeWise" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Fee Category</TableCell>
                    <TableCell>Cash</TableCell>
                    <TableCell>Cheque</TableCell>
                    <TableCell>Online</TableCell>
                    <TableCell>Write-Off</TableCell>
                    <TableCell>Neft</TableCell>
                    <TableCell>Total</TableCell>
                  </TableRow>
                ) : template === "dateWise" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Unique Id</TableCell>
                    <TableCell>Admission No</TableCell>
                    <TableCell>Student Name</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Total Fine</TableCell>
                    <TableCell>Total Discount</TableCell>
                    <TableCell>Receipt No.</TableCell>
                    <TableCell>Order Id</TableCell>
                    <TableCell>Transcation Id</TableCell>
                    <TableCell>Total Amount</TableCell>
                    <TableCell>User</TableCell>
                  </TableRow>
                ) : template === "receipt" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Receipt Number</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Division</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Mode Of Pay</TableCell>
                    <TableCell>Collected By</TableCell>
                  </TableRow>
                ) : template === "categoryWise" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Fine</TableCell>
                    <TableCell>Discount</TableCell>
                  </TableRow>
                ) : template === "groupCategoryWise" ? (
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Fee Category</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Fine</TableCell>
                    <TableCell>Discount</TableCell>
                  </TableRow>
                ) : (
                  <TableRow>
                    <TableCell>Select Any Template</TableCell>
                  </TableRow>
                )}
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <>
                      {template === "cashierWise" ? (
                        <TableRow key={`${row.id}-cashierWise`}>
                          <TableCell>{row.slNo ?? 1}</TableCell>
                          <TableCell>{row.cashier ?? 0}</TableCell>
                          <TableCell>{row.cash ?? 0}</TableCell>
                          <TableCell>{row.cheque ?? 0}</TableCell>
                          <TableCell>{row.online ?? 0}</TableCell>
                          <TableCell>{row?.["write-off"] ?? 0}</TableCell>
                          <TableCell>{row?.neft ?? 0}</TableCell>
                          <TableCell>{row?.total ?? 0}</TableCell>
                        </TableRow>
                      ) : template === "paymentModeWise" ? (
                        <TableRow key={`${row.id}-paymentModeWise`}>
                          <TableCell>
                            {row.feeCategory === "Total" ? "" : row.slNo}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">Total</span>
                            ) : (
                              row?.feeCategory ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row.cash ?? "--"}
                              </span>
                            ) : (
                              row?.cash ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row.online ?? "--"}
                              </span>
                            ) : (
                              row?.online ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row.cheque ?? "--"}
                              </span>
                            ) : (
                              row?.cheque ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row?.["write-off"] ?? "--"}
                              </span>
                            ) : (
                              row?.["write-off"] ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row?.neft ?? "--"}
                              </span>
                            ) : (
                              row?.neft ?? "--"
                            )}
                          </TableCell>
                          <TableCell>
                            {row.feeCategory === "Total" ? (
                              <span className="font-bold">
                                {row?.total ?? "--"}
                              </span>
                            ) : (
                              row?.total ?? "--"
                            )}
                          </TableCell>
                        </TableRow>
                      ) : template === "dateWise" ? (
                        <TableRow key={`${row.id}-dateWise`}>
                          <TableCell>{row?.class && row.slNo}</TableCell>
                          <TableCell>
                            {row?.uniqueId === "Total" ? (
                              <span className="font-bold">{row?.uniqueId}</span>
                            ) : (
                              row?.uniqueId ?? ""
                            )}
                          </TableCell>
                          <TableCell>{row.admissionNo ?? ""}</TableCell>
                          <TableCell>{row.studentName ?? ""}</TableCell>
                          <TableCell>
                            {row?.class
                              ? `${row.class} / ${row.division ?? ""}`
                              : ""}
                          </TableCell>
                          <TableCell>
                            {!row?.class ? (
                              <span className="font-bold">
                                {row?.totalFine}
                              </span>
                            ) : (
                              row?.totalFine ?? ""
                            )}
                          </TableCell>
                          <TableCell>
                            {!row?.class ? (
                              <span className="font-bold">
                                {row?.totalDiscount}
                              </span>
                            ) : (
                              row?.totalDiscount ?? ""
                            )}
                          </TableCell>
                          <TableCell>{row?.receiptNo ?? ""}</TableCell>
                          <TableCell>{row?.orderId ?? ""}</TableCell>
                          <TableCell>{row?.transactionId ?? ""}</TableCell>
                          <TableCell>
                            {!row?.class ? (
                              <span className="font-bold">
                                {row?.totalAmount}
                              </span>
                            ) : (
                              row?.totalAmount ?? ""
                            )}
                          </TableCell>
                          <TableCell>{row?.user ?? ""}</TableCell>
                        </TableRow>
                      ) : template === "receipt" ? (
                        <TableRow key={`${row.id}-receipt`}>
                          <TableCell>{row.slNo ?? 1}</TableCell>
                          <TableCell>{row.receiptNo ?? "--"}</TableCell>
                          <TableCell>
                            {row.studentName ? row.studentName : "--"}
                          </TableCell>
                          <TableCell>{row.class ?? "--"}</TableCell>
                          <TableCell>{row.division ?? "--"}</TableCell>
                          <TableCell>{row.amount ?? "--"}</TableCell>
                          <TableCell>{row.modeOfPay ?? "--"}</TableCell>
                          <TableCell>{row.collectedBy ?? "--"}</TableCell>
                        </TableRow>
                      ) : template === "categoryWise" ? (
                        <TableRow key={`${row.id}-categoryWise`}>
                          <TableCell>{row.slNo ?? 1}</TableCell>
                          <TableCell>
                            {row?.feeCategory === "Total" ? (
                              <b>Total</b>
                            ) : (
                              row.feeCategory ?? "--"
                            )}
                          </TableCell>
                          <TableCell>{row.amount ?? "--"}</TableCell>
                          <TableCell>{row.fine ?? "--"}</TableCell>
                          <TableCell>{row.discount ?? "--"}</TableCell>
                        </TableRow>
                      ) : template === "groupCategoryWise" ? (
                        <TableRow key={`${row.id}-groupCategoryWise`}>
                          <TableCell>{row.slNo ?? 1}</TableCell>
                          <TableCell>
                            {" "}
                            {row?.feeCategory === "Total" ? (
                              <b>Total</b>
                            ) : (
                              row.feeCategory ?? "--"
                            )}
                          </TableCell>
                          <TableCell>{row.amount ?? "--"}</TableCell>
                          <TableCell>{row.fine ?? "--"}</TableCell>
                          <TableCell>{row.discount ?? "--"}</TableCell>
                        </TableRow>
                      ) : (
                        <TableRow>
                          <TableCell>Select Any Template</TableCell>
                        </TableRow>
                      )}
                    </>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={
                      template === "cashierWise" ||
                      template === "paymentModeWise" ||
                      template === "receipt"
                        ? 8
                        : template === "dateWise"
                        ? 12
                        : 5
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
