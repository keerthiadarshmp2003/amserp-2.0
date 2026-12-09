import { Print } from "@mui/icons-material";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import { QuickPaymentProps } from "@/interface/quickpayment/quickpayment";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import {
  fetchQuickPaymentList,
  changepage,
} from "@/redux/slice/quickPayment/quickPaymentListSlice";
import DivisionReportCard from "./DivisionReportCard";

export default function DivisionReportList({
  orgId,
  session,
  feeTypeId,
}: {
  orgId: string;
  session: any;
  feeTypeId: string;
}) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const quickpayment = useSelector(
    (state: any) => state.quickPaymentStoreList.data
  );
  const page = useSelector((state: any) => state.quickPaymentStoreList.page);
  const count = useSelector((state: any) => state.quickPaymentStoreList.count);
  const search = useSelector(
    (state: any) => state.quickPaymentStoreList.search
  );
  const status = useSelector(
    (state: any) => state.quickPaymentStoreList.status
  );
  const [selectedPaid, setSelectedPaid] = useState<any>([]);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const openQuickPayment = () => {
    const selectedPaidIds =
      selectedPaid && selectedPaid?.map((row: any) => row.id).join(",");
    setModalState({
      title: "Report",
      isOpen: true,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
    });
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const isCheckedStatement = useCallback(
    () => selectedPaid?.length === quickpayment?.length,
    [selectedPaid]
  );

  const handleAllStatement = () => {
    if (isCheckedStatement()) {
      setSelectedPaid([]);
    } else {
      setSelectedPaid(quickpayment);
    }
  };

  const getQuickPaymentList = () => {
    // dispatch(
    //   fetchQuickPaymentList({
    //     session,
    //     orgId,
    //     feeTypeId,
    //   })
    // );
  };

  useEffect(() => {
    getQuickPaymentList();
  }, [search, page]);

  return (
    <>
      <div className="p-5  pt-0  overflow-hidden ">
        <div className=" flex justify-end mb-4">
          <Tooltip
            title={
              quickpayment && quickpayment?.length > 0
                ? "Print"
                : "There is no data to print"
            }
            arrow
          >
            <Button
              onClick={() =>
                quickpayment && quickpayment?.length > 0 && openQuickPayment()
              }
              sx={{ textTransform: "none" }}
              className={` ${
                quickpayment && quickpayment?.length > 0
                  ? "!bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                  : "!bg-gray-400 !cursor-not-allowed"
              }  !text-white !mt-4 !px-6 `}
            >
              <Print className="!text-white mr-2" />
              Print
            </Button>
          </Tooltip>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell style={{ minWidth: "100px" }}>
                  Admission No.
                </TableCell>
                <TableCell style={{ minWidth: "100px" }}>
                  Student Name
                </TableCell>
                <TableCell>Receipt Number</TableCell>
                <TableCell>Paid Date</TableCell>
                <TableCell>Current Year Amount</TableCell>
                <TableCell>Previous Year Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && quickpayment.length > 0 ? (
                quickpayment.map((row: any, index: number) => (
                  <DivisionReportCard
                    key={index}
                    data={row}
                    index={index}
                    selectedPaid={selectedPaid}
                    setSelectedPaid={setSelectedPaid}
                  />
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getQuickPaymentList}
                  count={8}
                  status={status}
                  data={quickpayment}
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

        <RemoteModal
          open={deleteModalState.isOpenDelete}
          modalTitle={deleteModalState.titleDelete}
          modalBody={deleteModalState.body}
          width={"xs"}
          okText={deleteModalState.btnTxt}
          closeText={deleteModalState.cancelTxt}
          handleClose={() =>
            setDeleteModalState({ ...deleteModalState, isOpenDelete: false })
          }
          handleOK={() => deleteModalState.handleSubmit()}
        />

        <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={`Fee Report`}
          width={"md"}
          modalBody={<></>}
        />
      </div>
    </>
  );
}
