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
import { useEffect, useState } from "react";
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
import {
  cleandata,
  fetchCollectiveReport,
} from "@/redux/slice/report/collectiveSliceReport";
import moment from "moment";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function CollectiveReport({ orgId, session }: any) {
  const [paymentType, setPaymentType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [limit, setLimit] = useState(20);
  const [endDate, setEndDate] = useState("");
  const dispatch = useDispatch<any>();
  const slice = useSelector((state: any) => state.collectiveStoreReportList);

  const report = slice.data ?? [];
  const count = slice.count ?? 0;
  const status = slice.status ?? "";

  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const dateRange =
    startDate && endDate && `Start Date : ${startDate} - End Date : ${endDate}`;
  const headerText = `Spark IT / ${paymentType} / ${dateRange}`;

  // const exportToExcel = async () => {
  //   const transformedData = transformDataKeys(report);

  //   const workbook = new ExcelJS.Workbook();
  //   const worksheet = workbook.addWorksheet("Data");

  //   const headerMainRow = worksheet.addRow([headerText]);
  //   worksheet.mergeCells(
  //     `A1:${String.fromCharCode(64 + Object.keys(transformedData[0]).length)}1`
  //   );
  //   headerMainRow.getCell(1).alignment = { horizontal: "center" };
  //   headerMainRow.getCell(1).font = { bold: true, size: 12 };

  //   const dynamicKeys = Object.keys(transformedData);

  //   const headerRow: any = [];
  //   const monthHeaderRow: any = [];

  //   dynamicKeys.forEach((key) => {
  //     if (typeof transformedData[key] === "object") {
  //       headerRow.push(key, key);
  //       monthHeaderRow.push(
  //         ...Object.keys(transformedData[key]).map((subKey) => `${subKey}`)
  //       );
  //     } else {
  //       headerRow.push(key);
  //       monthHeaderRow.push("");
  //     }
  //   });

  //   worksheet.addRow(headerRow);
  //   worksheet.addRow(monthHeaderRow);

  //   let rowCount = 0;

  //   dynamicKeys.forEach((key, index) => {
  //     if (typeof transformedData[key] === "object") {
  //       const subItems = transformedData[key];
  //       const length = Object.keys(subItems).length;

  //       // if (index === 0) {
  //       //   worksheet.mergeCells(1, 1, 1, length);
  //       // } else {
  //       //   worksheet.mergeCells(1, rowCount + 1, 1, rowCount + length);
  //       // }

  //       rowCount += length;
  //     } else {
  //       // worksheet.mergeCells(1, rowCount + 1, 1, rowCount + 1);
  //       rowCount += 1;
  //     }
  //   });

  //   worksheet.getRow(2).eachCell((cell, colNumber) => {
  //     const key = dynamicKeys[colNumber - 1];
  //     const isObject =
  //       typeof transformedData[key] === "object" ||
  //       typeof transformedData[key] === "undefined";

  //     if (!isObject) {
  //       cell.font = { bold: true, color: { argb: "000000" } };
  //     } else {
  //       cell.font = { bold: true, color: { argb: "FF0000" } };
  //       cell.border = {
  //         top: { style: "thin", color: { argb: "FF0000" } },
  //         left: { style: "thin", color: { argb: "FF0000" } },
  //         bottom: { style: "thin", color: { argb: "FF0000" } },
  //         right: { style: "thin", color: { argb: "FF0000" } },
  //       };
  //     }

  //     cell.alignment = { vertical: "middle", horizontal: "center" };
  //   });

  //   worksheet.getRow(3).eachCell((cell, colNumber) => {
  //     const key = dynamicKeys[colNumber - 1];
  //     const isObject =
  //       typeof transformedData[key] === "object" ||
  //       typeof transformedData[key] === "undefined";
  //     if (isObject) {
  //       cell.font = { bold: true, color: { argb: "FF0000" } };
  //       cell.alignment = { vertical: "middle", horizontal: "center" };
  //       cell.border = {
  //         top: { style: "thin", color: { argb: "FF0000" } },
  //         left: { style: "thin", color: { argb: "FF0000" } },
  //         bottom: { style: "thin", color: { argb: "FF0000" } },
  //         right: { style: "thin", color: { argb: "FF0000" } },
  //       };
  //     }
  //   });

  //   const dataRow: any = [];
  //   dynamicKeys.forEach((key) => {
  //     if (typeof transformedData[key] === "object") {
  //       const values = transformedData[key];
  //       dataRow.push(
  //         ...Object.keys(values).map((subKey) => `${values[subKey]}`)
  //       );
  //     } else {
  //       dataRow.push(transformedData[key]);
  //     }
  //   });

  //   const row = worksheet.addRow(dataRow);

  //   row.eachCell((cell, colNumber) => {
  //     const key = dynamicKeys[colNumber - 1];
  //     const isObject =
  //       typeof transformedData[key] === "object" ||
  //       typeof transformedData[key] === "undefined";
  //     if (!isObject) {
  //       cell.font = { color: { argb: "000000" } };
  //     } else {
  //       cell.font = { color: { argb: "FF0000" } };
  //       cell.border = {
  //         top: { style: "thin", color: { argb: "FF0000" } },
  //         left: { style: "thin", color: { argb: "FF0000" } },
  //         bottom: { style: "thin", color: { argb: "FF0000" } },
  //         right: { style: "thin", color: { argb: "FF0000" } },
  //       };
  //     }

  //     cell.alignment = { vertical: "middle", horizontal: "center" };
  //   });

  //   worksheet.columns.forEach((column) => {
  //     column.width = 15;
  //   });

  //   const buffer = await workbook.xlsx.writeBuffer();
  //   const blob = new Blob([buffer], {
  //     type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //   });
  //   const timestamp = new Date().toISOString().replace(/[-T:\.Z]/g, "");
  //   saveAs(blob, `collective-report_${timestamp}.xlsx`);
  // };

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

      pdf.save(`collective-report_${timestamp}.pdf`);
    });
  };

  const data: any = {
    "Dynamic Key A": 1,
    "Dynamic Key B": "Hello",
    "Dynamic Key 1": {
      Jan: 9,
      Feb: 23,
    },
    "Dynamic Key 2": {
      Jan: 5,
      Feb: 18,
      Mar: 18,
    },
    "Dynamic Key 4": {
      Mar: 5,
      Apr: 18,
      May: 18,
      Jun: 18,
      July: 18,
    },
  };

  // const generateExcel = async () => {
  // const transformedData = transformDataKeys(report);
  // console.log("transformData", transformedData);
  // const allRestKeys: any = [];
  // transformedData.forEach((row: any, index: number) => {
  //   const rest = row;
  //   const restKeys = Object.keys(rest).slice(13);
  //   allRestKeys.push(...restKeys);
  //   const newRow = { ...row };
  //   restKeys.forEach((key, idx) => {
  //     if (idx % 2 === 0) {
  //       newRow[key] = rest[key];
  //     }
  //   });
  //   transformedData[index] = newRow;
  // });
  // const dynamicKeys = [
  //   ...new Set([...Object.keys(transformedData[0]), ...allRestKeys]),
  // ];
  // const workbook = new ExcelJS.Workbook();
  // const worksheet = workbook.addWorksheet("Dynamic Data");
  // const uniqueHeaders = new Set();
  // const uniqueMonths = [];

  // dynamicKeys.forEach((key) => {
  //   if (!key || !transformedData) return;

  //   transformedData.forEach((data: any) => {
  //     if (data && data[key]) {
  //       if (typeof data[key] === "object") {
  //         const subKeys = Object.keys(data[key]).map((subKey) => `${subKey}`);
  //         console.log("key", ...subKeys);

  //         subKeys.forEach((subKey) => {
  //           uniqueMonths.push(subKey);
  //         });
  //       } else {
  //         const quotedKey = `${key}`;
  //         if (!uniqueMonths.includes(quotedKey)) {
  //           uniqueMonths.push(quotedKey);
  //         }
  //       }
  //     }
  //   });

  //   if (transformedData[key] && typeof transformedData[key] === "object") {
  //     if (!uniqueHeaders.has(key)) {
  //       uniqueHeaders.add(key);
  //     }
  //   } else {
  //     const quotedKey = `${key}`;
  //     if (!uniqueHeaders.has(quotedKey)) {
  //       uniqueHeaders.add(quotedKey);
  //     }
  //   }
  // });

  // console.log("Unique Headers:", Array.from(uniqueHeaders));
  // console.log("Unique Months:", uniqueMonths);

  // worksheet.addRow(Array.from(uniqueHeaders));
  // worksheet.addRow(Array.from(uniqueMonths));

  // let columnIndex = 1; // Start from the first column

  // dynamicKeys.forEach((key) => {
  //   let maxSpan = 1; // To track the max span for merging

  // transformedData.forEach((data) => {
  //   if (data[key] && typeof data[key] === "object") {
  //     const subKeys = Object.keys(data[key]);
  //     maxSpan = Math.max(maxSpan, subKeys.length); // Update maxSpan based on sub-header count
  //   }
  // });

  // if (maxSpan > 1) {
  //     // Merge cells for the primary header (e.g., "Mock Sub") across its sub-headers
  //     worksheet.mergeCells(1, columnIndex, 1, columnIndex + maxSpan - 1);
  //     worksheet.getCell(1, columnIndex).value = key; // Set the primary header

  //     // Handle merging for each sub-header individually
  //     transformedData.forEach((data) => {
  //       if (data[key] && typeof data[key] === "object") {
  //         const subKeys = Object.keys(data[key]);

  //         subKeys.forEach((subKey, subIndex) => {
  //           worksheet.getCell(2, columnIndex + subIndex).value = subKey; // Set the sub-header value
  //           worksheet.mergeCells(
  //             2,
  //             columnIndex + subIndex,
  //             2,
  //             columnIndex + subIndex
  //           ); // Merge each sub-header cell
  //         });
  //       }
  //     });

  //     columnIndex += maxSpan; // Move the column index forward by the max span
  //   } else {
  //     // Handle single header entries
  //     worksheet.mergeCells(1, columnIndex, 1, columnIndex);
  //     worksheet.getCell(1, columnIndex).value = key; // Set the single header value
  //     columnIndex += 1; // Move to the next column
  //   }
  // });

  // worksheet.getRow(1).eachCell((cell, colNumber) => {
  //   const key = dynamicKeys[colNumber - 1];
  //   const isObject =
  //     typeof transformedData[key] === "object" ||
  //     typeof transformedData[key] === "undefined";

  //   if (!isObject) {
  //     cell.font = { bold: true, color: { argb: "000000" } };
  //   } else {
  //     cell.font = { bold: true, color: { argb: "FF0000" } };
  //     cell.border = {
  //       top: { style: "thin", color: { argb: "FF0000" } },
  //       left: { style: "thin", color: { argb: "FF0000" } },
  //       bottom: { style: "thin", color: { argb: "FF0000" } },
  //       right: { style: "thin", color: { argb: "FF0000" } },
  //     };
  //   }

  //   cell.alignment = { vertical: "middle", horizontal: "center" };
  // });

  // worksheet.getRow(2).eachCell((cell, colNumber) => {
  //   const key = dynamicKeys[colNumber - 1];
  //   const isObject =
  //     typeof transformedData[key] === "object" ||
  //     typeof transformedData[key] === "undefined";
  //   if (isObject) {
  //     cell.font = { bold: true, color: { argb: "FF0000" } };
  //     cell.alignment = { vertical: "middle", horizontal: "center" };
  //     cell.border = {
  //       top: { style: "thin", color: { argb: "FF0000" } },
  //       left: { style: "thin", color: { argb: "FF0000" } },
  //       bottom: { style: "thin", color: { argb: "FF0000" } },
  //       right: { style: "thin", color: { argb: "FF0000" } },
  //     };
  //   }
  // });

  // const dataRow: any = [];
  // dynamicKeys.forEach((data) => {
  //   console.log("key2", data);
  //   // if (typeof data[key] === "object") {
  //   //   const values = data[key];
  //   //   dataRow.push(
  //   //     ...Object.keys(values).map((subKey) => `${values[subKey]}`)
  //   //   );
  //   // } else {
  //   //   dataRow.push(data[key]);
  //   // }
  // });

  // transformedData.forEach((data1) => {
  //   const dynamicKeys = Object.values(data1);
  //   worksheet.addRow(dynamicKeys);
  // console.log("key", dynamicKeys);
  // dynamicKeys.forEach((key) => {
  //   console.log("key2", key);
  //   if (typeof data1[key] === "object" && data1[key] !== null) {
  //     const values = data1[key];
  //     dataRow.push(
  //       ...Object.keys(values).map((subKey) => `${values[subKey]}`)
  //     );
  //   } else {
  //     dataRow.push(data1[key]);
  //   }
  // });
  // });

  // const row = worksheet.addRow(dataRow);

  // row.eachCell((cell, colNumber) => {
  //   const key = dynamicKeys[colNumber - 1];
  //   const isObject =
  //     typeof data[key] === "object" || typeof data[key] === "undefined";
  //   if (!isObject) {
  //     cell.font = { color: { argb: "000000" } };
  //   } else {
  //     cell.font = { color: { argb: "FF0000" } };
  //     cell.border = {
  //       top: { style: "thin", color: { argb: "FF0000" } },
  //       left: { style: "thin", color: { argb: "FF0000" } },
  //       bottom: { style: "thin", color: { argb: "FF0000" } },
  //       right: { style: "thin", color: { argb: "FF0000" } },
  //     };
  //   }

  //   cell.alignment = { vertical: "middle", horizontal: "center" };
  // });

  // worksheet.columns.forEach((column) => {
  //   column.width = 15;
  // });

  // const buffer = await workbook.xlsx.writeBuffer();
  // const blob = new Blob([buffer], { type: "application/octet-stream" });
  // const url = window.URL.createObjectURL(blob);
  // const a = document.createElement("a");
  // a.href = url;
  // a.download = "DynamicData.xlsx";
  // a.click();
  // window.URL.revokeObjectURL(url);
  // };

  const handleExport = async () => {
    const convertKey = (key: string): string => {
      return key
        .replace(/([A-Z])/g, " $1")
        .trim()
        .replace(" - ", " ")
        .replace(/^\w/, (c) => c.toUpperCase());
    };

    const transformCollectiveDataKeys = <T extends Record<string, any>>(
      data: T[]
    ): any => {
      return data.map((item) => {
        const newItem: Record<string, any> = {};
        for (const key in item) {
          if (item.hasOwnProperty(key)) {
            newItem[convertKey(key)] = item[key];
          }
        }
        return newItem;
      });
    };

    const transformedData = transformCollectiveDataKeys(report);
    const workbook = new ExcelJS.Workbook();
    const worksheet: any = workbook.addWorksheet("Report");

    const headersSet = new Set();
    const mainKeyToColor: any = {};
    const objectKeys = new Set();
    const mainKeysInOrder: any = new Set();

    const darkColors = [
      "FFB22222",
      "FF228B22",
      "FF00008B",
      "FF8B008B",
      "FF8B4513",
      "FF006400",
      "FF191970",
      "FF800080",
    ];

    transformedData.forEach((item: any) => {
      Object.keys(item).forEach((key) => {
        if (typeof item[key] === "object" && item[key] !== null) {
          objectKeys.add(key);
          Object.keys(item[key]).forEach((nestedKey) => {
            if (!mainKeyToColor[key]) {
              mainKeysInOrder.add(`${key} - ${nestedKey}`);
            }
          });
        } else {
          headersSet.add(key);
        }
      });
    });

    const mainKeysInOrderArray = Array.from(mainKeysInOrder).sort();
    const sortedHeadersSet = new Set();
    mainKeysInOrderArray.forEach((key) => sortedHeadersSet.add(key));
    const ArrHead = Array.from(headersSet);
    const ArrSortHead = Array.from(sortedHeadersSet);
    const amountIndex = ArrHead.indexOf("Division");
    const headers = [
      ...ArrHead.slice(0, amountIndex + 1),
      ...ArrSortHead,
      ...ArrHead.slice(amountIndex + 1),
    ];

    const generateColor = (() => {
      let colorIndex = 0;
      return (key: any) => {
        if (!mainKeyToColor[key]) {
          mainKeyToColor[key] = darkColors[colorIndex++ % darkColors.length];
        }
        return mainKeyToColor[key];
      };
    })();

    worksheet.columns = headers.map((header: any) => {
      const [mainKey] = header.split(" - ");
      const headerStyle = {
        font: {
          color: objectKeys.has(mainKey)
            ? { argb: generateColor(mainKey) }
            : { argb: "00000000" },
          bold: objectKeys.has(mainKey) ? true : false,
        },
      };
      return { header, key: header, width: 20, style: headerStyle };
    });

    const headerText = `Spark IT / Collective Report [ ${
      paymentType ?? "--"
    } ] For the date ${startDate ?? "--"} - ${endDate ?? "--"}`;

    const titleRow = worksheet.getRow(1);
    titleRow.getCell(1).value = headerText;
    titleRow.getCell(1).font = { bold: true, size: 12 };
    titleRow.getCell(1).alignment = { horizontal: "center" };
    worksheet.mergeCells(1, 1, 1, headers?.length);
    titleRow.commit();

    const headerRow = worksheet.getRow(2);
    headers.forEach((header: any, colIndex) => {
      const [mainKey] = header.split(" - ");
      const cell = headerRow.getCell(colIndex + 1);
      cell.value = header;
      cell.alignment = { horizontal: "center" };
      cell.font = {
        color: objectKeys.has(mainKey)
          ? { argb: generateColor(mainKey) }
          : { argb: "00000000" },
        bold: true,
      };

      if (objectKeys.has(mainKey)) {
        cell.border = {
          top: { style: "thin", color: { argb: generateColor(mainKey) } },
          left: { style: "thin", color: { argb: generateColor(mainKey) } },
          bottom: { style: "thin", color: { argb: generateColor(mainKey) } },
          right: { style: "thin", color: { argb: generateColor(mainKey) } },
        };
      }
    });
    headerRow.commit();

    transformedData.forEach((item: any, rowIndex: number) => {
      const rowData: any = {};
      headers.forEach((header: any) => {
        const [mainKey, nestedKey] = header.split(" - ");
        rowData[header] = nestedKey
          ? item[mainKey]?.[nestedKey] ?? ""
          : item[mainKey];
      });

      const row = worksheet.getRow(rowIndex + 3);
      row.values = Object.values(rowData);

      headers.forEach((header: any, colIndex) => {
        const [mainKey] = header.split(" - ");
        if (objectKeys.has(mainKey)) {
          const cell = row.getCell(colIndex + 1);
          cell.alignment = { horizontal: "center" };
          cell.font = {
            bold: true,
            color: { argb: generateColor(mainKey) },
          };
          cell.border = {
            top: { style: "thin", color: { argb: generateColor(mainKey) } },
            left: { style: "thin", color: { argb: generateColor(mainKey) } },
            bottom: { style: "thin", color: { argb: generateColor(mainKey) } },
            right: { style: "thin", color: { argb: generateColor(mainKey) } },
          };
        }
      });
      row.commit();
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `collective-report_${timestamp}.xlsx`);
  };

  const getReport = () => {
    dispatch(
      fetchCollectiveReport({
        session,
        orgId,
        limit,
        startDate,
        endDate,
        modeOfPay: paymentType,
      })
    );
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
                <div className={` w-[100%] h-full flex `}>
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
                  <Button
                    sx={{
                      textTransform: "none",
                    }}
                    onClick={() => {
                      if (startDate && endDate && paymentType) {
                        getReport();
                      }
                    }}
                    color="primary"
                    className={` ${
                      startDate && endDate && paymentType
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
                      handleExport();
                      // generateExcel();
                      if (report?.length > 0) {
                        // exportToExcel();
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
                  Fee Collection Register [ {paymentType ?? "--"} ] For the date{" "}
                  {startDate ?? "--"} - {endDate ?? "--"}
                </span>
              </h1>
            </div>
          )}
          <TableContainer>
            <Table aria-label="customized table">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Unique Id</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Admission No
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Student Name
                  </TableCell>
                  <TableCell style={{ minWidth: "200px" }}>
                    Fee Waiver Category
                  </TableCell>
                  <TableCell style={{ minWidth: "200px" }}>Class</TableCell>
                  <TableCell style={{ minWidth: "200px" }}>
                    Mode Of Payment{" "}
                  </TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Fine
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Discount
                  </TableCell>
                  <TableCell style={{ minWidth: "150px" }}>
                    Total Amount
                  </TableCell>
                  <TableCell style={{ minWidth: "200px" }}>Receipt</TableCell>
                  <TableCell style={{ minWidth: "150px" }}>Paid Date</TableCell>
                  <TableCell>Remark</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {status !== "loading" && report.length > 0 ? (
                  report.map((row: any, index: number) => (
                    <>
                      <TableRow key={row.id}>
                        <TableCell>{row.slNo ?? 1}</TableCell>
                        <TableCell>{row.uniqueId ?? "--"}</TableCell>
                        <TableCell>{row.admissionNo ?? "--"}</TableCell>
                        <TableCell>{row.studentName ?? "--"}</TableCell>
                        <TableCell>{row.feeWaiverCategory ?? "--"}</TableCell>
                        <TableCell>
                          {row.class ?? "--"} / {row.division ?? "--"}
                        </TableCell>
                        <TableCell>{row.paymentType ?? "--"}</TableCell>
                        <TableCell>{row.amount ?? 0}</TableCell>
                        <TableCell>{row.totalFine ?? 0}</TableCell>
                        <TableCell>{row.totalDiscount ?? 0}</TableCell>
                        <TableCell>{row.totalAmount ?? 0}</TableCell>
                        <TableCell>{row.receiptNo ?? "--"}</TableCell>
                        <TableCell>
                          {moment(row.paidDate).format("DD-MM-YYYY") ?? "--"}
                        </TableCell>
                        <TableCell>{row.remark ?? "--"}</TableCell>
                      </TableRow>
                    </>
                  ))
                ) : (
                  <RemoteTableInstant
                    handleApi={getReport}
                    count={14}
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
