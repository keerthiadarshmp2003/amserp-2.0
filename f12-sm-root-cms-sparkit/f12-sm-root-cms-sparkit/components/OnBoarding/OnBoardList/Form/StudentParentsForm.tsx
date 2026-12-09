import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";

export default function StudentparentForm({
  studentDetails,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const dispatch = useDispatch<any>();
  const initialFormValues = {
    fatherName: "",
    fatherMobileNumber: "",
    fatherJob: "",
    motherName: "",
    motherMobileNumber: "",
    motherJob: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("fatherName", studentDetails?.fatherName ?? "");
      setValue("fatherMobileNumber", studentDetails?.fatherMobile ?? "");
      setValue("fatherJob", studentDetails?.fatherJob ?? "");
      setValue("motherName", studentDetails?.motherName ?? "");
      setValue("motherMobileNumber", studentDetails?.motherMobile ?? "");
      setValue("motherJob", studentDetails?.motherJob ?? "");
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails: any = { ...studentDetails };
      updateDetails.fatherName = data?.fatherName ?? "";
      updateDetails.fatherMobile = data?.fatherMobileNumber ?? "";
      updateDetails.fatherJob = data?.fatherJob ?? "";
      updateDetails.motherName = data?.motherName ?? "";
      updateDetails.motherMobile = data?.motherMobileNumber ?? "";
      updateDetails.motherJob = data?.motherJob ?? "";

      dispatch(assignStudentData(updateDetails));
      handleChangeTab(4);
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
      <form className="p-[10px]" onSubmit={onSubmit}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={12} md={12} item>
            <li>
              <p>Father&apos;s Details</p>
            </li>
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="fatherName"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="fatherName"
                  variant="outlined"
                  type="text"
                  label="Father's name"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Father's name is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="fatherMobileNumber"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="fatherMobileNumber"
                  variant="outlined"
                  type="text"
                  label="Father's Mobile number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={
                  //  error ? "Father's Mobile number is required" : null
                  //}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="fatherJob"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="fatherJob"
                  variant="outlined"
                  type="text"
                  label="Father's job"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Father's job is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={12} sm={12} md={12} item>
            <li>
              <p>Mother&apos;s Details</p>
            </li>
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="motherName"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="motherName"
                  variant="outlined"
                  type="text"
                  label="Mother's name"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Mother's name is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="motherMobileNumber"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="motherMobileNumber"
                  variant="outlined"
                  type="text"
                  label="Mother's Mobile number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={
                  //  error ? "Mother's Mobile number is required" : null
                  //}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="motherJob"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="motherJob"
                  variant="outlined"
                  type="text"
                  label="Mother's job"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Mother's job is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
        </Grid>
        <Grid container className="!mt-6">
          <Grid container className="flex w-full justify-between">
            <Button
              onClick={() => handleChangeTab(2)}
              type="submit"
              className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
            >
              <ChevronLeft className="!mr-3" /> Back
            </Button>
            <RemoteButton
              submit={true}
              isForm={true}
              title={"Next"}
              className=""
              icon={<ChevronRight />}
            />
          </Grid>
        </Grid>
      </form>
    </div>
  );
}
