import React, { useEffect, useRef, useState } from "react";
import { Modal, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import CreatePayment from "@/network/api/authenticated/collection/CreatePayment";
import moment from "moment";

interface PaymentSuccessModalProps {
  open: boolean;
  handleClose: () => void;
  handleCloseModal: () => void;
  url: string;
  data: any;
  studentId: string;
  paymentListData: any;
  session: any;
  setIsClick: any;
  handleLoadApi: any;
  setSelectedStatement: any;
  openReport: any;
}

const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({
  open,
  data,
  studentId,
  paymentListData,
  session,
  setIsClick,
  handleLoadApi,
  handleClose,
  handleCloseModal,
  setSelectedStatement,
  openReport,
  url,
}) => {
  useEffect(() => {
    if (data) {
      localStorage.setItem("paymentData", JSON.stringify(data));
    }
  }, [data]);

  const handleFormApi = async () => {
    const paymentData = JSON.parse(localStorage.getItem("paymentData") || "{}");
    try {
      const api = new CreatePayment(false);
      api.input(
        paymentData?.paymentType,
        paymentData?.remark,
        studentId,
        paymentData?.bank,
        paymentData?.chequeNo,
        paymentData?.chequeDate,
        paymentData?.visible,
        paymentData?.paymentDate || String(moment().format("YYYY-MM-DD")),
        paymentData?.receiptNo,
        paymentListData
      );
      const res = await api.fetch(session);
      if (res.success) {
        localStorage.removeItem("paymentData");
        handleClose();
        handleCloseModal();
        handleLoadApi();
        setIsClick(false);
        setSelectedStatement([]);
        toast.success("Payment completed");
        const selectedPaidIds = res?.data?.i?.map((row: any) => row).join(",");
        openReport(selectedPaidIds);
      } else {
        setIsClick(false);
        toast.error(
          res.meta.message ? res.meta.message : "Something went wrong !"
        );
      }
    } catch (error) {
      toast.error("Something went wrong !");
    }
  };

  useEffect(() => {
    const handleMessage = (event: any) => {
      if (event.origin === "https://dev.pg.edviron.com") {
        if (event.data?.content === "Payment Status: /payment-success") {
          handleFormApi();
        } else if (event.data?.content === "Payment Status: /payment-failure") {
          toast.error("Payment Failed !");
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <Modal
      open={open}
      onClose={() => {
        handleCloseModal();
        // handleClose();
      }}
      className="flex justify-center items-center "
    >
      <div className="relative bg-[#f2f5ff] w-[90vw] max-w-4xl h-[95vh] rounded-lg shadow-lg overflow-hidden">
        {/* Close Button */}
        <IconButton
          onClick={() => {
            handleCloseModal();
            handleClose();
          }}
          className="absolute top-2 left-[92%] z-10 text-gray-600 hover:text-gray-900"
        >
          <CloseIcon />
        </IconButton>

        <iframe
          src={url}
          className="w-full h-full pb-6"
          frameBorder="0"
          title="Payment Success"
        ></iframe>
      </div>
    </Modal>
  );
};

export default PaymentSuccessModal;
