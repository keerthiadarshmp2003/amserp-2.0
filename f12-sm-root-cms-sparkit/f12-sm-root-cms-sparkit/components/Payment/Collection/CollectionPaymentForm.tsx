import { FeePaidFormProps } from "@/interface/collection/collection";
import {
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { fetchReceipt } from "@/redux/slice/collection/feeReceiptSlice";
import CreatePayment from "@/network/api/authenticated/collection/CreatePayment";
import moment from "moment";
import { DeleteModal } from "@/interface/modal";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import PaymentSuccessModal from "./PaymentSuccessModal";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function CollectionPaymentForm({
  studentId,
  selectedStatement,
  setSelectedStatement,
  session,
  orgId,
  handleClose,
  handleLoadApi,
  openReport,
  setIsWriteOff,
  settings,
  totalAmount,
}: FeePaidFormProps) {
  const dispatch = useDispatch<any>();
  const receiptDetails = useSelector(
    (state: any) => state.feeReceiptStoreView.data
  );
  const [isClick, setIsClick] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState<any>({
    isOpen: false,
    id: "",
    amount: 0,
    data: null,
  });
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const isDate =
    settings &&
    settings?.find((row: any) => row?.key === "payment defualt date")?.value ===
      "false"
      ? false
      : true;
  const initialFormValues = {
    name: "",
    roundOff: 0,
    endDate: "",
    receiptNo: "",
  };
  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const paymentTypeId = watch("paymentType");
  const roundOff = watch("roundOff");
  const paymentDate = watch("paymentDate");

  const paymentListData =
    selectedStatement &&
    selectedStatement.map((row: any) => ({
      sfc: row.sfc,
      ft: row.ft,
      i: row.id,
      a: row.a,
      f: row.f,
      d: row.d,
    }));

  const handleOpenModal = (id: string, amount: number, data: any) => {
    setIsModalOpen({
      isOpen: true,
      id: id,
      amount: amount,
      data: data,
    });
  };

  const handleCloseModal = () => {
    setIsModalOpen({
      isOpen: false,
      id: "",
      amount: 0,
    });
  };

  const changeDate = (callBack: () => void) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to change the defualt date?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => {
        callBack();
        setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
      },
    });
  };

  const makePayment = (data: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to procced the payment?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => handleFormApi(data),
    });
  };

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    try {
      if (
        data?.paymentType === "cash" ||
        data?.paymentType === "write-off" ||
        data?.paymentType === "cheque" ||
        data?.paymentType === "neft"
      ) {
        const api = new CreatePayment(false);
        api.input(
          data?.paymentType,
          data?.remark,
          studentId,
          data?.bank,
          data?.chequeNo,
          data?.chequeDate,
          data?.visible,
          data?.paymentDate || String(moment().format("YYYY-MM-DD")),
          data?.receiptNo,
          paymentListData
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setSelectedStatement([]);
          toast.success("Payment completed");
          const selectedPaidIds = res?.data?.i
            ?.map((row: any) => row)
            .join(",");
          openReport(selectedPaidIds);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } else {
        const api = new CreatePayment(true);
        api.input(
          data?.paymentType,
          data?.remark,
          studentId,
          data?.bank,
          data?.chequeNo,
          data?.chequeDate,
          data?.visible,
          data?.paymentDate || String(moment().format("YYYY-MM-DD")),
          data?.receiptNo,
          paymentListData
        );

        const res = await api.fetch(session);
        if (res.success) {
          await handleOpenModal(res?.data?.cri, res?.data?.a, data);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      }
    } catch (error: any) {
      toast.error(error ? error : "Something went wrong !");
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    makePayment(data);
  });

  useEffect(() => {
    dispatch(fetchReceipt({ session, orgId }));
  }, []);

  useEffect(() => {
    if (receiptDetails) {
      setValue("receiptNo", receiptDetails.receipt ?? "");
    }
  }, [receiptDetails, setValue]);

  const totalFine =
    selectedStatement &&
    selectedStatement.reduce((total: number, row: any) => {
      const fineTotalForRow = Array.isArray(row.ft)
        ? row.ft.reduce(
            (ftTotal: number, ftItem: any) => ftTotal + (ftItem.f || 0),
            0
          )
        : 0;

      return total + fineTotalForRow;
    }, 0);

  return (
    <div className="px-8 pt-10 bg-slate-50 pb-8 mt-5 rounded-[8px]">
      <div className="mb-4 -mt-5 flex justify-between">
        <p className=" text-[17px] text-gray-600">Make Payment</p>
        <p className=" text-[17px] text-gray-600">
          Total Amount : {totalAmount}
        </p>
      </div>
      <Divider />
      <form className="mt-8" onSubmit={onSubmit}>
        <Grid container spacing={4}>
          <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="paymentType"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="paymentType"
                  variant="outlined"
                  select
                  label="Payment Mode *"
                  value={field.value ?? ""}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    if (e.target.value === "write-off") {
                      setIsWriteOff(true);
                    } else {
                      setIsWriteOff(false);
                    }
                  }}
                  fullWidth
                  className="common-payment-input"
                  size="small"
                  error={!!error}
                  helperText={error ? "Payment type is required" : null}
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Payment Mode</em>
                  </MenuItem>
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="online">Online</MenuItem>
                  <MenuItem value="cheque">Cheque / DD</MenuItem>
                  <MenuItem value="neft">NEFT / Other</MenuItem>
                  <MenuItem value="write-off">Write-Off</MenuItem>
                </TextField>
              )}
            />
          </Grid>
          <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="paymentDate"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="paymentDate"
                  variant="outlined"
                  type="date"
                  label="Payment Date *"
                  value={field.value || String(moment().format("YYYY-MM-DD"))}
                  onChange={(e) => {
                    changeDate(() => field.onChange(e.target.value));
                  }}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  disabled={!isDate}
                  fullWidth
                  defaultValue={moment().format("YYYY-MM-DD")}
                  className="common-payment-input"
                  error={!!error}
                  helperText={error ? "Payment Date is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {paymentTypeId === "cheque" && (
            <>
              <Grid xs={12} sm={3} md={3} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.1 }}
                >
                  <Controller
                    name="bank"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="bank"
                        variant="outlined"
                        select
                        label="Bank *"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        fullWidth
                        className="common-payment-input"
                        size="small"
                        error={!!error}
                        helperText={error ? "Payment type is required" : null}
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Bank</em>
                        </MenuItem>
                        <MenuItem value="Bandhan Bank Ltd.">HDFC Bank</MenuItem>
                        <MenuItem value="Axis Bank Ltd">Axis Bank Ltd</MenuItem>
                        <MenuItem value="Bandhan Bank Ltd.">
                          Bandhan Bank Ltd.
                        </MenuItem>
                        <MenuItem value="Bank of Baroda">
                          Bank of Baroda
                        </MenuItem>
                        <MenuItem value="Bank of India">Bank of India</MenuItem>
                        <MenuItem value="Canara Bank">Canara Bank</MenuItem>
                        <MenuItem value="Central Bank of India">
                          Central Bank of India
                        </MenuItem>
                        <MenuItem value="City Union Bank Ltd.">
                          City Union Bank Ltd.
                        </MenuItem>
                        <MenuItem value="Dhanlaxmi Bank Ltd.">
                          Dhanlaxmi Bank Ltd.
                        </MenuItem>
                        <MenuItem value="Federal Bank Ltd.">
                          Federal Bank Ltd.
                        </MenuItem>
                        <MenuItem value="HDFC Bank Ltd">HDFC Bank Ltd</MenuItem>
                        <MenuItem value="ICICI Bank Ltd.">
                          ICICI Bank Ltd.
                        </MenuItem>
                        <MenuItem value="IDBI Bank Ltd.">
                          IDBI Bank Ltd.
                        </MenuItem>
                        <MenuItem value="IDFC First Bank Ltd.">
                          IDFC First Bank Ltd.
                        </MenuItem>
                        <MenuItem value="Indian Bank">Indian Bank</MenuItem>
                        <MenuItem value="Indian Overseas Bank">
                          Indian Overseas Bank
                        </MenuItem>
                        <MenuItem value="Induslnd Bank Ltd">
                          Induslnd Bank Ltd
                        </MenuItem>
                        <MenuItem value="Kotak Mahindra Bank Ltd">
                          Kotak Mahindra Bank Ltd
                        </MenuItem>
                        <MenuItem value="Punjab National Bank">
                          Punjab National Bank
                        </MenuItem>
                        <MenuItem value="RBL Bank Ltd.">RBL Bank Ltd.</MenuItem>
                        <MenuItem value="South Indian Bank Ltd.">
                          South Indian Bank Ltd.
                        </MenuItem>
                        <MenuItem value="State Bank of India">
                          State Bank of India
                        </MenuItem>
                        <MenuItem value="UCO Bank">UCO Bank</MenuItem>
                        <MenuItem value="Union Bank of India">
                          Union Bank of India
                        </MenuItem>
                        <MenuItem value="YES Bank Ltd.">YES Bank Ltd.</MenuItem>
                        <MenuItem value="StateBank Of India">
                          State Bank Of India
                        </MenuItem>
                        <MenuItem value="kerala cooperative bank">
                          kerala Cooperative bank
                        </MenuItem>
                      </TextField>
                    )}
                  />
                </motion.div>
              </Grid>

              <Grid xs={12} sm={3} md={3} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.2 }}
                >
                  <Controller
                    name="chequeNo"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="chequeNo"
                        variant="outlined"
                        type="text"
                        label="Cheque / DD No. *"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        className="common-payment-input"
                        error={!!error}
                        helperText={
                          error ? "Cheque / DD No. is required *" : null
                        }
                        size="small"
                      />
                    )}
                  />
                </motion.div>
              </Grid>

              <Grid xs={12} sm={3} md={3} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.3 }}
                >
                  <Controller
                    name="chequeDate"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="chequeDate"
                        variant="outlined"
                        type="date"
                        label="Cheque / DD Date *"
                        value={field.value}
                        onChange={field.onChange}
                        InputLabelProps={{
                          shrink: true,
                        }}
                        fullWidth
                        className="common-payment-input"
                        error={!!error}
                        helperText={
                          error ? "Cheque / DD Date is required" : null
                        }
                        size="small"
                      />
                    )}
                  />
                </motion.div>
              </Grid>
            </>
          )}
          {paymentTypeId === "neft" ||
            (paymentTypeId === "online" && (
              <>
                <Grid xs={12} sm={3} md={3} item>
                  <motion.div
                    variants={formAnimationVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ ...transition, delay: 0.3 }}
                  >
                    <Controller
                      name="referenceNo"
                      control={control}
                      rules={{ required: true }}
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          name="referenceNo"
                          variant="outlined"
                          type="text"
                          label="Reference No. *"
                          value={field.value}
                          onChange={field.onChange}
                          fullWidth
                          className="common-payment-input"
                          error={!!error}
                          helperText={
                            error ? "Reference No. is required" : null
                          }
                          size="small"
                        />
                      )}
                    />
                  </motion.div>
                </Grid>
              </>
            ))}
          <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="receiptNo"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="receiptNo"
                  variant="outlined"
                  type="text"
                  label="Receipt No"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-payment-input"
                  InputLabelProps={{
                    shrink: field.value ? true : false,
                  }}
                  error={!!error}
                  helperText={error ? "Receipt No is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="totalAmount"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  disabled
                  name="totalAmount"
                  variant="outlined"
                  type="text"
                  label="Total Amount"
                  value={amount.toFixed(2)}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Total amount is required" : null}
                  size="small"
                />
              )}
            />
          </Grid> */}
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="roundOff"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="roundOff"
                  variant="outlined"
                  type="text"
                  label="Round Off"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Round off is required" : null}
                  size="small"
                />
              )}
            />
          </Grid> */}
          <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="fineAmount"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  disabled
                  name="fineAmount"
                  variant="outlined"
                  type="text"
                  label="Total Fine Amount"
                  value={totalFine}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Final amount is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="finalAmount"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  disabled
                  name="finalAmount"
                  variant="outlined"
                  type="text"
                  label="Final Amount"
                  value={Number(totalAmount) + Number(totalFine)}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Final amount is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>{" "}
          {/* <Grid item md={3} sm={3} className="-mt-3">
            <p className="-mt-3 text-[#717171] text-[12px]">
              Do you want receipt
            </p>
            <FormControlLabel
              control={
                <Controller
                  name="Isreceipt"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <Checkbox
                      color="primary"
                      name="Isreceipt"
                      className="common-input custom-checkbox"
                      checked={value}
                      size="small"
                      onChange={(e: any) => {
                        onChange(e);
                        setIsStatus(!isStatus);
                      }}
                    />
                  )}
                />
              }
              label={<p>{isStatus ? "Yes" : "No"}</p>}
            />
          </Grid> */}
        </Grid>
        <Grid container spacing={4} className="!mt-1">
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="remark"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  multiline
                  rows={3}
                  name="remark"
                  variant="outlined"
                  type="text"
                  label="Remark"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-payment-input"
                  // error={!!error}
                  // helperText={error ? "Final amount is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
        </Grid>
        <Grid container spacing={3} className="!mt-6">
          <Grid container justifyContent="flex-end">
            <RemoteButton
              title="Cancel"
              onClick={handleClose}
              className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
              isForm={true}
            />
            <RemoteButton
              disabled={isClick}
              submit={true}
              isForm={true}
              title="Pay Now"
            />
          </Grid>
        </Grid>
      </form>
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
      <PaymentSuccessModal
        open={isModalOpen?.isOpen}
        data={isModalOpen?.data}
        studentId={studentId}
        paymentListData={paymentListData}
        session={session}
        setIsClick={setIsClick}
        handleLoadApi={handleLoadApi}
        handleCloseModal={handleCloseModal}
        handleClose={handleClose}
        setSelectedStatement={setSelectedStatement}
        openReport={openReport}
        url={`https://dev.pg.edviron.com/collect-sdk-payments?collect_id=${isModalOpen?.id}&amount=${isModalOpen?.amount}`}
      />
    </div>
  );
}
