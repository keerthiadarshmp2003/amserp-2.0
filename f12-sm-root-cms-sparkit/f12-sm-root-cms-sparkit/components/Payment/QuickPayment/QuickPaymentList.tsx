import { Autorenew, Money } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useCallback, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import { QuickPaymentProps } from "@/interface/quickpayment/quickpayment";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import { changepage } from "@/redux/slice/quickPayment/quickPaymentListSlice";
import QuickPaymentListCard from "./QuickPaymentListCard";
import QuickPaymentReport from "./QuickReport";
import { toast } from "react-toastify";
import MakePayment from "@/network/api/authenticated/quickpayment/MakePayment";
import moment from "moment";

export default function QuickPaidList({
  orgId,
  session,
  feeTypeId,
  subCategoryId,
  classId,
  getQuickPaymentList,
}: QuickPaymentProps) {
  const router = useRouter();
  const currentDate = new Date();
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
  const quickPaymentList = useSelector(
    (state: any) => state.quickPaymentStoreList.data
  );
  const [selectedPayment, setSelectedPayment] = useState<any>([]);
  const [isClick, setIsClick] = useState(false);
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
    () =>
      selectedPayment?.length === quickpayment?.length &&
      selectedPayment?.length > 0,
    [selectedPayment]
  );

  const handleAllStatement = () => {
    if (isCheckedStatement()) {
      setSelectedPayment([]);
    } else {
      setSelectedPayment(quickpayment);
    }
  };

  const handleMakePayment = async () => {
    setIsClick(true);
    const quickPaymentId =
      selectedPayment && selectedPayment?.map((row: any) => row?.id)?.join(",");
    try {
      const api = new MakePayment();
      api.input(
        quickPaymentId,
        moment(currentDate).format("YYYY-MM-DD"),
        subCategoryId,
        feeTypeId,
        classId
      );
      const res = await api.fetch(session);
      if (res.success) {
        setIsClick(false);
        getQuickPaymentList();
        toast.success("Payment completed successfully");
      } else {
        setIsClick(false);
        toast.error(
          res.meta.message ? res.meta.message : "Something went wrong !"
        );
      }
    } catch (error: any) {
      toast.error(error ? error : "Something went wrong !");
    }
  };

  return (
    <>
      <div className="p-5  pt-0  overflow-hidden ">
        <div className=" flex justify-between">
          <div></div>
          <Tooltip
            title={
              selectedPayment && selectedPayment?.length > 0
                ? "Generate"
                : "Please select atleast one"
            }
            arrow
          >
            <Button
              sx={{
                textTransform: "none",
              }}
              disabled={isClick}
              onClick={() =>
                !isClick &&
                selectedPayment &&
                selectedPayment?.length > 0 &&
                handleMakePayment()
              }
              color="primary"
              className={` ${
                !isClick && selectedPayment && selectedPayment?.length > 0
                  ? "bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74]"
                  : "!bg-gray-400 !cursor-not-allowed"
              }  !text-white   !my-3 shadow-sm`}
            >
              <Money className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2" />{" "}
              Make Payment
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
                <TableCell>Amount</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Fine</TableCell>
                <TableCell>Create Date</TableCell>
                <TableCell
                  align={"center"}
                  className="!flex"
                  // style={{ height: "61px" }}
                >
                  <Checkbox
                    sx={{
                      color: "#fff",
                      "&.Mui-checked": {
                        color: "#fff",
                      },
                    }}
                    className="common-input relative left-[20px]"
                    checked={isCheckedStatement()}
                    onChange={handleAllStatement}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[30px] top-[15px]"
                    onClick={getQuickPaymentList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && quickpayment.length > 0 ? (
                quickpayment.map((row: any, index: number) => (
                  <QuickPaymentListCard
                    key={index}
                    data={row}
                    index={index}
                    selectedPayment={selectedPayment}
                    setSelectedPayment={setSelectedPayment}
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
          modalBody={<QuickPaymentReport />}
        />
      </div>
    </>
  );
}
