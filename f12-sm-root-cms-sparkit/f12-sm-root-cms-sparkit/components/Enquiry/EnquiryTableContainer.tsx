import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import Link from "next/link";
import React from "react";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import moment from "moment";
import { EnquiryListProps } from "@/interface/enquiry/enquiry";

export default function EnquiryTableContainer({
  enquiry,
  status,
  rowsPerPage,
  count,
  search,
  page,
  getEnquiryList,
  openEnquiry,
  openEnquiryDetails,
  deleteEnquiry,
}: EnquiryListProps) {
  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    // dispatch(changepage(newPage + 1));
  };

  return (
    <div>
      {" "}
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Code</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Created Date</TableCell>
              <TableCell align={"center"}>Status</TableCell>
              <TableCell align={"center"}>
                Action{" "}
                <Autorenew
                  className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                  onClick={getEnquiryList}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && enquiry.length > 0 ? (
              enquiry.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.code ?? "--"}</TableCell>
                  <TableCell>{row.name ?? "--"}</TableCell>
                  <TableCell>
                    {moment(row?.createdDate).format("DD-MM-YYYY")}
                  </TableCell>
                  <TableCell align={"center"}>
                    <p
                      className={`${
                        row?.status ? "active-status" : "rejected-status"
                      }`}
                    >
                      {row.status ? "Active" : "Inactive"}
                    </p>
                  </TableCell>
                  <TableCell align={"center"} width={200}>
                    <Tooltip arrow title="Edit Enquiry">
                      <Link href={""} onClick={() => openEnquiry(row.id)}>
                        <EditOutlined className={`tw-edit-button`} />
                      </Link>
                    </Tooltip>
                    <Tooltip arrow title="View Enquiry">
                      <Link
                        href={""}
                        onClick={() => openEnquiryDetails(row.id)}
                      >
                        <Visibility
                          className={`tw-view-button`}
                          color={"action"}
                        />
                      </Link>
                    </Tooltip>
                    <Tooltip arrow title="Delete Enquiry">
                      <Link href={""} onClick={() => deleteEnquiry(row.id)}>
                        <DeleteOutlined
                          className={`tw-delete-button`}
                          color={"secondary"}
                        />
                      </Link>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getEnquiryList}
                count={7}
                status={status}
                data={enquiry}
              />
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination component="div"
        className={"tw-pagination"}
        count={count ?? 0}
        page={page ? page - 1 : 0}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[]}
      />
    </div>
  );
}
