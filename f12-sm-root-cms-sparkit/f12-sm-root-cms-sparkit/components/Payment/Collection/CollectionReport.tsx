import React from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Button } from "@mui/material";
import { Print } from "@mui/icons-material";
import { useSelector } from "react-redux";
import moment from "moment";
import toWords from "num-to-words";

const CollectionReport = () => {
  const reportDetails = useSelector(
    (state: any) => state.feeReportStoreView.data
  );
  const now = moment();
  const formattedDateTime = now.format("MMMM Do YYYY, h:mm:ss a");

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

      pdf.save("fee-receipt.pdf");
    });
  };

  return (
    <div className="p-6">
      <div className="border-2 border-dashed border-gray-500 bg-white shadow-lg rounded-lg">
        <div id="pdf-content" className=" p-6">
          <div className="text-center mb-4">
            <img
              alt="Logo"
              src="/images/logo.png"
              className="w-[100px] height-[100px] absolute top-[60px]"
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
            <div className="text-center border-b border-gray-500 py-4 pt-0 rounded-t-lg">
              <h6 className="text-lg font-medium">
                <p className="py-3 pt-0 !text-[#039c7f] ">Fee Receipt</p>
              </h6>
            </div>
            <div className="px-4 ">
              <table className="w-full mb-4">
                <tbody>
                  <tr>
                    <td className="w-[155px] text-left font-medium">
                      <p className="py-3 pt-0">Session</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.academicName}
                      </p>
                    </td>{" "}
                    <td></td>
                    <td className="text-left font-medium">
                      <p className="py-3 pt-0">Course</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.studentData?.c ?? "--"} -{" "}
                        {reportDetails?.studentData?.d ?? "--"}
                      </p>
                    </td>
                  </tr>
                  <tr className="w-full">
                    <td className="w-[180px]  font-medium">
                      <p className="py-3 pt-0">Student Name</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.studentData?.n ?? "--"}
                      </p>
                    </td>
                    <td></td>
                    <td className="w-[155px] font-medium">
                      <p className="py-3 pt-0">Guardian Name</p>
                    </td>
                    <td>
                      <p className="py-3 pt-0">
                        : {reportDetails?.studentData?.gn ?? "--"}
                      </p>
                    </td>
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
                    <p className="py-3 pt-0 text-[12px]">Sub Catergory</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Fee Type</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Amount</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Fine</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Discount</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Paid Date</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Mode of Pay</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Receipt</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]  rounded-tr-[5px]"
                  >
                    <p className="py-3 pt-0 text-[12px]">Fine</p>
                  </th>
                </tr>
              </thead>

              <tbody>
                {reportDetails?.feeList &&
                  reportDetails?.feeList?.length > 0 &&
                  reportDetails?.feeList?.map((row: any, index: number) => (
                    <tr key={index}>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.sfc ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.ft ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.a ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.f ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.d ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.pd ?? "--"}
                        </p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.m && row?.m?.length > 0 ? row?.m : "--"}
                        </p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">
                          {row?.r && row?.r?.length > 0 ? row?.r : "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 text-[12px] ">{row?.f ?? 0}</p>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="border border-gray-500 rounded-lg mb-4 overflow-hidden">
            <table className="w-full mb-4">
              <thead>
                <tr>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-center border-b !text-[#039c7f]  border-gray-400 px-4  pb-4 rounded-tl-[5px]"
                  >
                    <p className="py-3 pt-0">Total Fine </p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-center border-b !text-[#039c7f]  border-gray-400 px-4  pb-4 rounded-tl-[5px]"
                  >
                    <p className="py-3 pt-0">Total Discount </p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-center border-b !text-[#039c7f]  border-gray-400 px-4  pb-4 rounded-tl-[5px]"
                  >
                    <p className="py-3 pt-0">Total Amount </p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-center border-b !text-[#039c7f]  border-gray-400 px-4  pb-4"
                  >
                    <p className="py-3 pt-0">Paid Amount</p>
                  </th>
                </tr>
                <tr>
                  <td className="text-center  px-4  pb-4">
                    <p className="py-3 pt-0">
                      INR {reportDetails?.fineAmount ?? 0} /-
                    </p>
                  </td>
                  <td className="text-center  px-4  pb-4">
                    <p className="py-3 pt-0">
                      INR {reportDetails?.totalDiscount ?? 0} /-
                    </p>
                  </td>
                  <td className="text-center  px-4  pb-4">
                    <p className="py-3 pt-0">
                      INR {reportDetails?.totalAmount ?? 0} /-
                    </p>
                  </td>
                  <td className="text-center  px-4  pb-4 rounded-tr-[5px]">
                    <p className="py-3 pt-0">
                      INR {reportDetails?.totalAmount ?? 0} /-
                    </p>
                  </td>
                </tr>
              </thead>
            </table>

            <p className="font-bold text-xs my-4 ml-2 !text-[#039c7f] ">
              (Amount in words:{" "}
              <span className="text-xs">
                {toWords(Number(reportDetails?.totalAmount ?? 0)).toUpperCase()}
                )
              </span>
            </p>
            <table className="w-full mb-2">
              <thead>
                <tr>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-left !text-[#039c7f]   px-4 pb-4"
                  >
                    <p className="py-3 pt-0">Details : </p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 text-right !text-[#039c7f]   px-4 pb-4"
                  >
                    <p className="py-3 pt-0">Signature : </p>
                  </th>
                </tr>
              </thead>
            </table>
          </div>{" "}
          <div className="text-xs px-4 py-5 mb-2">
            <p>
              This is a computer generated receipt, signature not required
              <span className="float-right">
                Receipt generated date &amp; time: {formattedDateTime}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={printPDF}
          sx={{ textTransform: "none" }}
          className="!mt-4 !px-6 ! bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white "
        >
          <Print className="!text-white mr-2" />
          Print Receipt
        </Button>
      </div>
    </div>
  );
};

export default CollectionReport;
