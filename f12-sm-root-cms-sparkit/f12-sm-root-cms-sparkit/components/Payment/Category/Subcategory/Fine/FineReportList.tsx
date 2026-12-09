import {
  Autorenew,
  DeleteOutlined,
  EditCalendar,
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
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../../../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchFineList,
  searchforlist,
} from "@/redux/slice/fine/fineListSlice";
import RemoteModal from "../../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteFine from "@/network/api/authenticated/fine/DeleteFine";
import { toast } from "react-toastify";
import moment from "moment";
import FineForm from "./FineForm";
import RemoteTableInstant from "../../../../RemoteService/RemoteTableInstant";
import useIsTeacher from "../../../../Utilities/isTeacher";
import { CategoryViewProps } from "@/interface/category/category";
import AddIcon from "@mui/icons-material/Add";
import { fetchFineReportList } from "@/redux/slice/fine/fineReportListSlice";

export default function FineReportList({
  orgId,
  session,
  categoryId,
}: CategoryViewProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const fine = useSelector((state: any) => state.fineReportStoreList.data);
  const page = useSelector((state: any) => state.fineReportStoreList.page);
  const count = useSelector((state: any) => state.fineReportStoreList.count);
  const search = useSelector((state: any) => state.fineReportStoreList.search);
  const status = useSelector((state: any) => state.fineReportStoreList.status);

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getFineList = () => {
    dispatch(fetchFineReportList({ session, orgId, categoryId }));
  };

  useEffect(() => {
    getFineList();
  }, [search, page]);

  return (
    <>
      <div className="pt-1">
        <div className=" flex justify-between">
          <p className="mb-2 text-[20px] text-gray-500">Fine Report List</p>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>fee Category</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Fine Type</TableCell>
                <TableCell>
                  Fine Amount{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[45%]"
                    onClick={getFineList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && fine.length > 0 ? (
                fine.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.feeCategory ?? "--"}</TableCell>
                    <TableCell>{row.type ?? "--"}</TableCell>
                    <TableCell>{row.fineAmount ?? "--"}</TableCell>
                    <TableCell>{row.fineType ?? "--"}</TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getFineList}
                  count={8}
                  status={status}
                  data={fine}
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
    </>
  );
}
