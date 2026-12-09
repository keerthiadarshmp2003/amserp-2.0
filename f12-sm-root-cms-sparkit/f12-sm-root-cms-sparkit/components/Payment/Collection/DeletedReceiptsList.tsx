import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import { DeletedReceiptsListProps } from "@/interface/collection/collection";
import { changepage, fetchDeleteReceiptsList } from "@/redux/slice/collection/deleteReceiptsListSlice";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
import moment from "moment";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function DeletedReceiptsList({
  orgId,
  session,
  studentId,
  classId,
  divisionId,
  academicId,
}: DeletedReceiptsListProps) {
  const page = useSelector((state: any) => state.deleteReceiptsStoreList.page);
  const count = useSelector(
    (state: any) => state.deleteReceiptsStoreList.count
  );
  const search = useSelector(
    (state: any) => state.deleteReceiptsStoreList.search
  );
  const dispatch = useDispatch<any>();
  const status = useSelector(
    (state: any) => state.deleteReceiptsStoreList.status
  );
  const collection = useSelector(
    (state: any) => state.deleteReceiptsStoreList.data
  );

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getDeletedReceiptsList = () => {
    dispatch(
      fetchDeleteReceiptsList({
        session,
        studentId,
        classId,
        divisionId,
        academicId,
      })
    );
  };

  useEffect(() => {
    getDeletedReceiptsList();
  }, [search, page]);

  return (
    <div className="p-5  pt-5  overflow-hidden ">
      <div className=" flex justify-between">
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Receipt</TableCell>
                <TableCell>Amt</TableCell>
                <TableCell style={{ minWidth: "100px" }}>
                  Sub Fee Category
                </TableCell>
                {/* <TableCell>Payment Date</TableCell> */}
                <TableCell>Deleted Date</TableCell>
                <TableCell style={{ minWidth: "100px" }}>
                  Deleted By
                </TableCell>
                <TableCell style={{ minWidth: "100px" }}>
                  Remark
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && collection.length > 0 ? (
                collection.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.receiptNumber ?? "--"}</TableCell>
                    <TableCell>{row.amount ?? "--"}</TableCell>
                    <TableCell>{row.subFeeCategory ?? "--"}</TableCell>
                    {/* <TableCell>
                      {moment(row.paidDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell> */}
                    <TableCell>
                      {moment(row.deletedDate).format("DD-MM-YYYY") ?? "--"}
                    </TableCell>
                    <TableCell>{row.deletedBy ?? "--"}</TableCell>
                    <TableCell>{row.remark ?? "--"}</TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getDeletedReceiptsList}
                  count={7}
                  status={status}
                  data={collection}
                />
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
      <TablePagination component="div"
        className={"tw-pagination"}
        count={count ?? 0}
        page={page ? page - 1 : 0}
        onPageChange={handleChangePage}
        rowsPerPage={1}
        rowsPerPageOptions={[]}
      />
    </div>
  );
}
