import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Button, CircularProgress } from "@mui/material";
import { Print } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import toWords from "num-to-words";
import { fetchIndividualReport } from "@/redux/slice/feeReport/individualReport";
import { ReceiptDetails } from "@/interface/feeReport/feeReport";

const IndividualStudentReport = ({
  orgId,
  session,
  studentId,
}: {
  orgId: string;
  session: any;
  studentId: string;
}) => {
  const reportDetails = useSelector(
    (state: any) => state.individualStudentReport.data
  );
  const dispatch = useDispatch<any>();
  const [isBtnLoading, setIsBtnLoading] = useState(false);

  const now = moment();
  const formattedDateTime = now.format("MMMM Do YYYY, h:mm:ss a");

  const printPDF = () => {
    const input: any = document.getElementById("pdf-content");

    html2canvas(input).then((canvas) => {
      setIsBtnLoading(true);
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

      pdf.save("fee-receipt.pdf");
      setIsBtnLoading(false);
    });
  };

  return (
    <div className="p-6 pt-0">
      <div className="flex justify-end">
        <Button
          disabled={!reportDetails?.student?.n || isBtnLoading}
          onClick={printPDF}
          sx={{ textTransform: "none" }}
          className="!mt-4 !px-6 ! bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white !mb-4 "
        >
          {isBtnLoading ? (
            <CircularProgress size={20} style={{ color: "white" }} />
          ) : (
            <>
              <Print className="!text-white mr-2" />
              Print
            </>
          )}
        </Button>
      </div>
      <div className="border-2 border-dashed border-gray-500 bg-white shadow-lg rounded-lg">
        <div id="pdf-content" className=" p-6">
          <div className="text-center mb-4">
            <img
              alt="Logo"
              src="../images/logo.png"
              className="w-[100px] height-[100px] absolute top-[330px]"
            />
            <h4 className="text-2xl font-medium mt-2">
              SPARKIT TECHNO SOLUTIONS PVT LTD
            </h4>
            <p className="mt-2 text-gray-600">
              4th Floor, Rema Plaza, S S Kovil Road, Thampanoor, Trivandrum,
              Kerala, India
            </p>
          </div>
          <div className="border border-gray-500 rounded-lg mb-4">
            <div className="px-4 ">
              <table className="w-full mb-4 mt-4">
                <tbody>
                  <tr>
                    <td className="w-[155px] text-left font-medium">
                      <p className="py-3 pt-0">Paid Report</p>
                    </td>
                  </tr>
                  <tr>
                    <td className="w-[155px] text-left font-medium">
                      <p className="py-3 pt-0">Admission No.</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">: {reportDetails?.student?.a}</p>
                    </td>{" "}
                    <td></td>
                    <td className="text-left font-medium">
                      <p className="py-3 pt-0">Name</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.n ?? "--"} -{" "}
                        {reportDetails?.student?.n ?? "--"}
                      </p>
                    </td>
                  </tr>
                  <tr className="w-full">
                    <td className="w-[180px]  font-medium">
                      <p className="py-3 pt-0">Class / Division</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.c ?? "--"} /{" "}
                        {reportDetails?.student?.d ?? "--"}
                      </p>
                    </td>
                    <td></td>
                    <td className="w-[155px] font-medium">
                      <p className="py-3 pt-0">Guardian Name</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.gn ?? "--"}
                      </p>
                    </td>
                  </tr>
                  <tr className="w-full">
                    <td className="w-[180px]  font-medium">
                      <p className="py-3 pt-0">Contact No.</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.pn ?? "--"}
                      </p>
                    </td>
                    <td></td>
                    <td></td>
                    <td></td>
                  </tr>
                  <tr className="w-full">
                    <td className="w-[180px]  font-medium">
                      <p className="py-3 pt-0">Address</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.cn ?? "--"}{" "}
                        {reportDetails?.student?.st ?? ""}{" "}
                        {reportDetails?.student?.ci ?? "--"}{" "}
                        {reportDetails?.student?.p}
                      </p>
                    </td>
                    <td></td>
                  </tr>
                  <tr className="w-full">
                    <td className="w-[180px]  font-medium">
                      <p className="py-3 pt-0">Total Amount</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.student?.ta ?? "--"}
                      </p>
                    </td>
                    <td></td>
                    <td></td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="border border-gray-500 rounded-lg mb-4 overflow-hidden">
            <table className="w-full mb-[5px]">
              <thead>
                <tr>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left rounded-tl-[5px] !text-[#039c7f] !bg-none"
                  >
                    <p className="py-3 pt-0">S.No</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Fee Subcategory</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Total Amount</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Paid Date</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b  w-[300px] border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Receipt</p>
                  </th>
                </tr>
              </thead>

              <tbody>
                {reportDetails?.receipt &&
                  reportDetails?.receipt?.length > 0 &&
                  reportDetails?.receipt?.map(
                    (row: ReceiptDetails, index: number) => (
                      <tr key={index}>
                        <td className="border-b border-[#efefef]">
                          <p className="py-3 pt-0">{index + 1}</p>
                        </td>
                        <td className="border-b border-[#efefef]">
                          <p className="py-3 pt-0">
                            {row?.subFeeCategory ?? "--"}
                          </p>
                        </td>
                        <td className="border-b border-[#efefef]">
                          <p className="py-3 pt-0">
                            {row?.totalAmount ?? "--"}
                          </p>
                        </td>
                        <td className="border-b border-[#efefef]">
                          <p className="py-3 pt-0">
                            {row?.paymentDate ?? "--"}
                          </p>
                        </td>{" "}
                        <td className="border-b border-[#efefef]">
                          <p className="py-3 pt-0 w-full word-break: break-all white-space: normal">
                            {row?.receiptCount ?? "--"}
                          </p>
                        </td>{" "}
                      </tr>
                    )
                  )}
              </tbody>
            </table>
            {reportDetails && reportDetails?.length === 0 && (
              <p className="p-5 text-center w-full">No Records</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndividualStudentReport;
