import { Print } from "@mui/icons-material";
import { Button, CircularProgress } from "@mui/material";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

export default function SubCategoryWiseFeeAllocationReport() {
  const reportDetails = useSelector(
    (state: any) => state.subCategoryWiseFeeAllocationReportStoreList.data
  );
  const [isBtnLoading, setIsBtnLoading] = useState(false);

  const printPDF = () => {
    if (reportDetails && reportDetails.length == 0) {
      toast.error("No Data Available");
      return;
    }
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
          disabled={reportDetails && reportDetails.length == 0}
          onClick={printPDF}
          sx={{ textTransform: "none" }}
          className="!mt-4 !px-6 ! bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white !mb-4 "
        >
          {false ? (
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
                    <p className="py-3 pt-0">Fee Category</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Sub Fee Category</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Fee For</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Class</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Division</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Fee Amount</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Fee Type</p>
                  </th>
                </tr>
              </thead>

              <tbody>
                {reportDetails &&
                  reportDetails?.length > 0 &&
                  reportDetails?.map((row: any, index: number) => (
                    <tr key={index}>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{index + 1}</p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row?.feeCategory ?? "--"}</p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">
                          {row?.subFeeCategory ?? "--"}
                        </p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row?.feeFor ?? "--"}</p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row?.class ?? "--"}</p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 w-full word-break: break-all white-space: normal">
                          {row.division ?? "--"}
                        </p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 w-full word-break: break-all white-space: normal">
                          {row.amount ?? "--"}
                        </p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0 w-full word-break: break-all white-space: normal">
                          {row.feeType ?? "--"}
                        </p>
                      </td>{" "}
                    </tr>
                  ))}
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
}
