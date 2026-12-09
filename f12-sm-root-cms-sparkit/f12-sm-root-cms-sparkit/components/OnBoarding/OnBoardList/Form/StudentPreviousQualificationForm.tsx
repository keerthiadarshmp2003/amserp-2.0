import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Loading from "@/components/Utilities/Loading";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";
import UpdateStudent from "@/network/api/authenticated/onboarding/UpdateStudent";
import { toast } from "react-toastify";

export default function StudentPreviousqualificationForm({
  studentDetails,
  session,
  handleChangeTab,
  importId,
  orgId,
}: StudentFormProps) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const initialFormValues = {
    schoolName: "",
    schoolAddress: "",
    qualification: "",
  };
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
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

  useEffect(() => {
    if (studentDetails) {
      setValue("schoolName", studentDetails?.schoolName ?? "");
      setValue("schoolAddress", studentDetails?.schoolAddress ?? "");
      setValue("qualification", studentDetails?.qualification ?? "");
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails = { ...studentDetails };

      updateDetails.schoolName = data?.schoolName;
      updateDetails.schoolAddress = data?.schoolAddress;
      updateDetails.qualification = data?.qualification;

      dispatch(assignStudentData(updateDetails));
      try {
        const api = new UpdateStudent();
        api.input(orgId, importId, updateDetails);

        const res = await api.fetch(session);
        if (res.success) {
          router.back();
          toast.success("Successfully updated");
        } else {
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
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
              name="qualification"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="qualification"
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
        </Grid>
        <Grid container className="!mt-6">
          <Grid container className="flex w-full justify-between">
            <Button
              onClick={() => handleChangeTab(4)}
              type="submit"
              className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
            >
              <ChevronLeft className="!mr-3" /> Back
            </Button>
            <RemoteButton
              disabled={false}
              submit={true}
              isForm={true}
              title={"Next"}
              className=""
              icon={<ChevronRight />}
            />
          </Grid>
        </Grid>
      </form>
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
