import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
import { changepage } from "@/redux/slice/feewaiver/feewaiverListSlice";
import { useDispatch, useSelector } from "react-redux";

export default function FeeWaiverSubCategoryList({
  handleRefresh,
}: {
  handleRefresh: () => void;
}) {
  /// redux state ::
  const dispatch = useDispatch<any>();
  const feewaiver = useSelector((state: any) => state.feewaiverStoreList.data);
  const page = useSelector((state: any) => state.feewaiverStoreList.page);
  const count = useSelector((state: any) => state.feewaiverStoreList.count);
  const status = useSelector((state: any) => state.feewaiverStoreList.status);

  ///
  const rowsPerPage = 20;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  return (
    <div>
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Exemption/Deduction </TableCell>
              <TableCell>Category / Gender</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Deduction%</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && feewaiver.length > 0 ? (
              feewaiver.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.ed ?? "--"}</TableCell>
                  <TableCell>{row.categoryGender ?? "--"}</TableCell>
                  <TableCell>{row.category ?? "--"}</TableCell>
                  <TableCell>{row.gender ?? "--"}</TableCell>
                  <TableCell>
                    {row.ed !== "Category"
                      ? row.deductionType === "Amount"
                        ? row.deductionAmount
                        : row.deductionType === "Percentange"
                        ? `${row.deductionAmount} %`
                        : 0
                      : 0}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={handleRefresh}
                count={7}
                status={status}
                data={feewaiver}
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
