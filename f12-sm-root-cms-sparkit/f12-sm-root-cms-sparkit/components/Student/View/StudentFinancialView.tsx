import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Button, Grid, TextField } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  AccountBalance,
  CreditScore,
  Person,
  CalendarMonth,
  Notes,
  StickyNote2,
  InsertDriveFile,
} from "@mui/icons-material";
import moment from "moment";
import Image from "next/image";
import { useEffect, useState } from "react";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import { toast } from "react-toastify";
import UpdateFinance from "@/network/api/authenticated/student/UpdateFinance";

export default function StudentFinancialView({ session, handleApi }: any) {
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const [withdrawnNote, setwithDrawnNote] = useState<any>("");
  const [referenceId, setReferenceId] = useState<any>(null);
  const [fileCount, setFileCount] = useState(0);
  const [fileValidation, setFileValidation] = useState(true);
  const [modalDocumentViewState, setModalDocumentViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const openDocumentView = (url: string, t: string) => {
    setModalDocumentViewState({
      title: t,
      isOpen: true,
      url: url,
    });
  };

  const handleDocumentCloseView = () => {
    setModalDocumentViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const handleFileCountChange = (updater: any) => {
    setFileCount((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (next > 0) setFileValidation(true);
      return next;
    });
  };

  const updateDueAmount = async () => {
    try {
      const api = new UpdateFinance(studentDetails?.id);
      api.input(withdrawnNote);
      let res = await api.fetch(session);
      if (res.success) {
        setReferenceId(studentDetails?.id);
        toast.success("Successfully updated !");
      } else {
        toast.error("Unable to update the due");
      }
    } catch (error) {
      toast.error("Unable to update the due");
    }
  };

  return (
    <div className="tw-view-container rounded-[8px]">
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px]">
            {studentDetails?.isWithdraw ? (
              <>
                <Grid xs={12} sm={3} md={3} item className="tw-grid">
                  <CreditScore className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Is Withdrawn</p>
                    <p className="tw-view-text">
                      {studentDetails?.isWithdraw
                        ? "Withdrawn"
                        : "Not withdrawn"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={3} md={3} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Withdrawn By</p>
                    <p className="tw-view-text">
                      {studentDetails?.withdrawBy ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={3} md={3} item className="tw-grid">
                  <CalendarMonth className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Withdrawn Date</p>
                    <p className="tw-view-text">
                      {moment(studentDetails?.withdrawDate).format(
                        "DD-MM-YYYY"
                      ) ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={3} md={3} item className="tw-grid">
                  <Notes className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Withdrawn Note</p>
                    <p className="tw-view-text">
                      {studentDetails?.withdrawNote ?? "--"}
                    </p>
                  </div>
                </Grid>
                {studentDetails?.withdrawDocument && (
                  <Grid xs={12} sm={3} md={3} item className="tw-grid">
                    <StickyNote2 className="tw-view-icon" />
                    <div>
                      <p className="tw-view-text-title">Withdrawn Document</p>
                      <div
                        key={studentDetails?.withdrawDocument}
                        onClick={() =>
                          openDocumentView(
                            studentDetails?.withdrawDocument,
                            "Withdrawn Document"
                          )
                        }
                        className="w-[150px] h-[150px] cursor-pointer"
                      >
                        <Image
                          src={"/images/pdf.png"}
                          width={100}
                          height={100}
                          alt="Attachment"
                        />
                      </div>
                    </div>
                  </Grid>
                )}
              </>
            ) : (
              <>
                <Grid xs={12} sm={3} md={3} item className="tw-grid">
                  <CreditScore className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Is Withdrawn</p>
                    <p className="tw-view-text">
                      {studentDetails?.isWithdraw
                        ? "Withdrawn"
                        : "Not withdrawn"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={6} md={6} item className="tw-grid">
                  <AccountBalance className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Due Amount</p>
                    <p className="tw-view-text">{studentDetails?.dueAmount}</p>
                  </div>
                </Grid>
              </>
            )}
            {!studentDetails?.isWithdraw &&
              Number(studentDetails?.dueAmount) === 0 && (
                <>
                  <Grid xs={12} sm={6} md={6} item className="tw-grid">
                    <Notes className="tw-view-icon" />
                    <div className="w-full">
                      <p className="tw-view-text-title">Note</p>
                      <TextField
                        value={withdrawnNote}
                        onChange={(e: any) => setwithDrawnNote(e.target.value)}
                        fullWidth
                        multiline
                        rows={3}
                      />
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={12} md={12} className="tw-grid">
                    <InsertDriveFile className="tw-view-icon" />
                    <div>
                      <p className="tw-view-text-title">Upload Document</p>
                      <RemoteImageUpload
                        toast={toast}
                        session={session}
                        url={process.env.APIURL}
                        imageUrl={""}
                        width={"100px"}
                        height={"100px"}
                        handleApi={handleApi}
                        type={"WITHDRAW_DOC"}
                        thumbnail={false}
                        rightPosition={"10px"}
                        referenceId={referenceId}
                        isMultiple={false}
                        isPdfOnly={true}
                        isCreate={true}
                        title={"due document"}
                        fileCount={handleFileCountChange}
                      />
                      {!fileValidation && (
                        <p
                          className={`text-[12px]  pl-[8px] pt-[5px] text-[#d32f2f] text-bold`}
                        >
                          File is required
                        </p>
                      )}
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={12} md={12} className="tw-grid mt-4">
                    <Button
                      onClick={() => {
                        if (fileCount && withdrawnNote?.length !== 0) {
                          updateDueAmount();
                        }
                      }}
                      sx={{
                        textTransform: "none",
                      }}
                      className={`${
                        fileCount === 0 || withdrawnNote?.length === 0
                          ? "!bg-[#b3b3b3]"
                          : "!bg-[#28BCA2] hover:!bg-[#154a41]"
                      } !text-white h-[30px] !rounded-[8px]  !ml-[43%]`}
                    >
                      Save
                    </Button>
                  </Grid>
                </>
              )}
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}

      <RemoteModal
        open={modalDocumentViewState.isOpen}
        handleClose={handleDocumentCloseView}
        modalTitle={modalDocumentViewState.title}
        width={"md"}
        modalBody={<FileView link={modalDocumentViewState.url} />}
      />
    </div>
  );
}
