import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Button } from "@mui/material";
import { Print } from "@mui/icons-material";
import { useSelector } from "react-redux";
import moment from "moment";

const QuickReport = () => {
  const reportDetails = useSelector(
    (state: any) => state.quickPaymentReportStoreList.data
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
      <div className="flex justify-end">
        <Button
          onClick={printPDF}
          sx={{ textTransform: "none" }}
          className="!mb-4 !-mt-2 !px-6 ! bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white "
        >
          <Print className="!text-white mr-2" />
          Print Receipt
        </Button>
      </div>
      <div className="border-2 border-dashed border-gray-500 bg-white shadow-lg rounded-lg relative">
        <div id="pdf-content" className=" p-6">
          <div className="text-center mb-4">
            <img
              alt="Logo"
              src="/images/logo.png"
              className="w-[100px] height-[100px] absolute top-[0px]"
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
                    <p className="py-3 pt-0">Admission No.</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Student Name</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Amount</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Fine</p>
                  </th>
                  <th
                    style={{ background: "none" }}
                    className=" !pt-3 border-b border-gray-500  text-left !text-[#039c7f]"
                  >
                    <p className="py-3 pt-0">Paid Date</p>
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
                        <p className="py-3 pt-0">{row.admissionNo ?? "--"}</p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row.studentName ?? "--"}</p>
                      </td>
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row.amount ?? "--"}</p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">{row.fine ?? "--"}</p>
                      </td>{" "}
                      <td className="border-b border-[#efefef]">
                        <p className="py-3 pt-0">
                          {moment(row.paidDate).format("DD-MM-YYYY") ?? "--"}
                        </p>
                      </td>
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
};

export default QuickReport;
