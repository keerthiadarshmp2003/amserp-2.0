import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useRouter } from "next/router";
import Loading from "@/components/Utilities/Loading";
import UpdateStudentPreviousQualification from "@/network/api/authenticated/student/Update/UpdateStudentPreviousQualification";
import CreateStudentPreviousQualification from "@/network/api/authenticated/student/Create/CreateStudentPreviousQualification";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";

export default function StudentPreviousQualificationForm({
  studentId,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const initialFormValues = {
    schoolName: "",
    schoolAddress: "",
    Qualification: "",
  };
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("schoolName", studentDetails?.previousSchoolName ?? "");
      setValue("schoolAddress", studentDetails?.previousSchoolAddress ?? "");
      setValue("Qualification", studentDetails?.previousQualification ?? "");
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "previous" }));
  };

  useEffect(() => {
    if (studentDetails) {
      getFormData();
    }
  }, []);

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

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

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    setIsLoading(true);
    if (studentDetails) {
      try {
        const api = new UpdateStudentPreviousQualification(studentId);
        api.input(
          "previous",
          studentId,
          data?.schoolName,
          data?.schoolAddress,
          data?.Qualification
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success(
            "Previous Qualification Information updated successfully"
          );
          changePage("/student");
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
        setIsLoading(false);
      }
    } else {
      try {
        const api = new CreateStudentPreviousQualification();
        api.input(
          "previous",
          studentId,
          data?.schoolName,
          data?.schoolAddress,
          data?.Qualification
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success(
            "Previous Qualification Information created successfully"
          );
          changePage("/student");
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
        setIsLoading(false);
      } catch (error: any) {
        setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
        setIsLoading(false);
      }
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
      {(studentId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="schoolName"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="schoolName"
                    variant="outlined"
                    type="text"
                    label="School Name"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "School name is required" : null}
                    size="small"
                    multiline
                    rows={3}
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="schoolAddress"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="schoolAddress"
                    variant="outlined"
                    type="text"
                    label="School Address"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "School address is required" : null}
                    size="small"
                    multiline
                    rows={3}
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="Qualification"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="Qualification"
                    variant="outlined"
                    type="text"
                    label="Previous qualification"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    multiline
                    rows={3}
                  />
                )}
              />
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
                  handleApi={getFormData}
                  type={"STUDENT_MARK_DOC"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Mark List")
                  }
                  referenceId={studentDetails.id}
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
                  handleApi={getFormData}
                  type={"STUDENT_BIRTH_CERTIFICATE"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Birth Certificate")
                  }
                  referenceId={studentDetails.id}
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
                  handleApi={getFormData}
                  type={"STUDENT_TRANSFER_CERTIFICATE"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Transfer Certificate")
                  }
                  referenceId={studentDetails.id}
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
                  handleApi={getFormData}
                  type={"STUDENT_CASTE_CERTIFICATE"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Caste Certificate")
                  }
                  referenceId={studentDetails.id}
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
                  handleApi={getFormData}
                  type={"STUDENT_MIGRATION_CERTIFICATE"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Migration Certificate")
                  }
                  referenceId={studentDetails.id}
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
                  handleApi={getFormData}
                  type={"STUDENT_AFFIDAVIT_CERTIFICATE"}
                  thumbnail={false}
                  onClick={() =>
                    openFileView(studentDetails?.image, "Affidavit")
                  }
                  referenceId={studentDetails.id}
                />
              </Grid>
            )}
          </Grid>
          <Grid container className="!mt-6">
            <Grid container className="flex w-full justify-between">
              <Button
                onClick={() => handleChangeTab(4)}
                className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
              >
                <ChevronLeft className="!mr-3" /> Back
              </Button>
              {isLoading ? (
                <Button className=" w-[110px] tw-button !p-1 !px-4 !text-[#fff] !text-[13px]">
                  <Loading />
                </Button>
              ) : (
                <RemoteButton
                  disabled={isClick}
                  submit={true}
                  isForm={true}
                  title={"Next"}
                  className=""
                  icon={<ChevronRight />}
                />
              )}
            </Grid>
          </Grid>
        </form>
      ) : (
        <RemoteThumbanailShimmer height={360} />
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
