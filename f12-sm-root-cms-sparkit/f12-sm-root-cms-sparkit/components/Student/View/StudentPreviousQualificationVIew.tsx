import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { Apartment, HomeWork, School } from "@mui/icons-material";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import { useState } from "react";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";
import { toast } from "react-toastify";

export default function StudentPreviousQualificationView({
  session,
  handleApi,
}: any) {
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const openFileView = (url: string, title: string) => {
    setModalFileViewState({
      title: title,
      isOpen: true,
      url: url,
    });
  };

  const handleFileCloseView = () => {
    setModalFileViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  return (
    <div className="tw-view-container rounded-[8px]">
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px]">
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Apartment className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">School Name</p>
                <p className="tw-view-text">
                  {studentDetails?.previousSchoolName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <School className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Previous Qualification</p>
                <p className="tw-view-text">
                  {studentDetails?.previousQualification ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={6} item className="tw-grid">
              <HomeWork className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Previous School Address</p>
                <p className="tw-view-text">
                  {studentDetails?.previousSchoolAddress ?? "--"}
                </p>
              </div>
            </Grid>
            {studentDetails?.markList && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Mark List
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousMarkList
                      ? studentDetails?.previousMarkList
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_MARK_DOC"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Mark List")
                  }
                />
              </Grid>
            )}
            {studentDetails?.birthCertificate && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Birth Certificate
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousBirthCertificate
                      ? studentDetails?.previousBirthCertificate
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_BIRTH_CERTIFICATE"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Birth Certificate")
                  }
                />
              </Grid>
            )}
            {studentDetails?.transferCertificate && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Transfer Certificate
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousTransferCertificate
                      ? studentDetails?.previousTransferCertificate
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_TRANSFER_CERTIFICATE"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Transfer Certificate")
                  }
                />
              </Grid>
            )}
            {studentDetails?.casteCertificate && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Caste Certificate
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousCasteCertificate
                      ? studentDetails?.previousCasteCertificate
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_CASTE_CERTIFICATE"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Caste Certificate")
                  }
                />
              </Grid>
            )}
            {studentDetails?.migrationCertificate && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Migration Certificate
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousMigrationCertificate
                      ? studentDetails?.previousMigrationCertificate
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_MIGRATION_CERTIFICATE"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Migration Certificate")
                  }
                />
              </Grid>
            )}
            {studentDetails?.affidavit && (
              <Grid xs={6} sm={2} md={2} item>
                <span className="text-black text-[12px] font-medium">
                  Affidavit
                </span>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={
                    studentDetails?.previousAffidavit
                      ? studentDetails?.previousAffidavit
                      : ""
                  }
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_AFFIDAVIT_CERTIFICATE"}
                  thumbnail={false}
                  referenceId={studentDetails.id}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Affidavit")
                  }
                />
              </Grid>
            )}
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}
      <RemoteModal
        open={modalFileViewState.isOpen}
        handleClose={handleFileCloseView}
        modalTitle={modalFileViewState.title}
        width={"md"}
        modalBody={<FileView link={modalFileViewState.url} />}
      />
    </div>
  );
}
