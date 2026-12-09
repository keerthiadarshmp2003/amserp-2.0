import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import {
  changepage,
  fetchEmployeeReport,
} from "@/redux/slice/report/employeeReport";
import { Badge, Download } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { saveAs } from "file-saver";
import { timestamp, transformDataKeys } from "@/components/Utilities/report";
import ExcelJS from "exceljs";

export default function EmployeeReport({ orgId, session }: any) {
  const [itemCount, setItemCount] = useState(20);
  const rowsPerPage = 20;

  const dispatch = useDispatch<any>();

  const report = useSelector(
    (state: any) => state.employeeReportStoreList.data
  );
  const page = useSelector((state: any) => state.employeeReportStoreList.page);

  const count = useSelector(
    (state: any) => state.employeeReportStoreList.count
  );
  const status = useSelector(
    (state: any) => state.employeeReportStoreList.status
  );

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
    // header format
    const headerText = `Spark IT / Employee Report`;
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
    saveAs(blob, `employee-report_${timestamp}.xlsx`);
  };

  const getReport = () => {
    dispatch(
      fetchEmployeeReport({
        session,
        limit: itemCount,
      })
    );
  };

  useEffect(() => {
    getReport();
  }, []);

  return (
    <>
      <RemoteMiniHeader
        isButton={false}
        title="Employee Report"
        Icon={Badge}
        buttonTitle="Add"
        searchTitle=""
      />

      <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
        <div className="p-5  bg-white">
          <div className="flex justify-normal items-center">
            <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
              <div className="flex">
                <div className="h-full w-full flex justify-end">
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
                  <TableCell>Code</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Phone Number</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Gender</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <TableRow key={row.id ?? row.uniqueId ?? index}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{row.uniqueId ?? "--"}</TableCell>
                      <TableCell>{row.firstName ?? "--"}</TableCell>
                      <TableCell>{row.role ?? "--"}</TableCell>
                      <TableCell>{row.phoneNumber ?? "--"}</TableCell>
                      <TableCell>{row.email ?? "--"}</TableCell>
                      <TableCell>{row.gender ?? "--"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={8}
                    status={status}
                    data={null}
                  />
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {/* <TablePagination component="div"
            className={"tw-pagination"}
            count={count}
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
