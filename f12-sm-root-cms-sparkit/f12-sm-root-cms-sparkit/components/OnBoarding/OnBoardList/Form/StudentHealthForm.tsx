import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";

export default function StudentHealthForm({
  studentDetails,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const dispatch = useDispatch<any>();
  const initialFormValues = {
    complexion: "",
    weight: "",
    height: "",
    markOfIdentity: "",
    clinicalHistory: "",
    allergicHistory: "",
    contactName: "",
    contactNumber: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("complexion", studentDetails?.complexion ?? "");
      setValue("weight", studentDetails?.weight ?? "");
      setValue("height", studentDetails?.height ?? "");
      setValue("markOfIdentity", studentDetails?.identificationMark ?? "");
      setValue("clinicalHistory", studentDetails?.clinicalHistory ?? "");
      setValue("allergicHistory", studentDetails?.allergicHistory ?? "");
      setValue("contactName", studentDetails?.emerContactName ?? "");
      setValue("contactNumber", studentDetails?.emerContactNumber ?? "");
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails: any = { ...studentDetails };
      updateDetails.complexion = data?.complexion ?? "";
      updateDetails.weight = data?.weight ?? "";
      updateDetails.height = data?.height ?? "";
      updateDetails.identificationMark = data?.markOfIdentity ?? "";
      updateDetails.clinicalHistory = data?.clinicalHistory ?? "";
      updateDetails.allergicHistory = data?.allergicHistory ?? "";
      updateDetails.emerContactName = data?.contactName ?? "";
      updateDetails.emerContactNumber = data?.contactNumber ?? "";

      dispatch(assignStudentData(updateDetails));
      handleChangeTab(5);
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
              <p>Health Details</p>
            </li>
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="complexion"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="complexion"
                  variant="outlined"
                  type="text"
                  label="Complexion"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Complexion is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="weight"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="weight"
                  variant="outlined"
                  type="text"
                  label="Weight (Kg)"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Weight (Kg) is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="height"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="height"
                  variant="outlined"
                  type="text"
                  label="Height (cm)"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Height (cm) is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="markOfIdentity"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="markOfIdentity"
                  variant="outlined"
                  type="text"
                  label="Mark Of Identity"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                  multiline
                  rows={4}
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="clinicalHistory"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="clinicalHistory"
                  variant="outlined"
                  type="text"
                  label="Clinical history"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                  multiline
                  rows={4}
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="allergicHistory"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="allergicHistory"
                  variant="outlined"
                  type="text"
                  label="Allergic history"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                  multiline
                  rows={4}
                />
              )}
            />
          </Grid>
          <Grid xs={12} sm={12} md={12} item>
            <li>
              <p>Emergency Details</p>
            </li>
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="contactName"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="contactName"
                  variant="outlined"
                  type="text"
                  label="Contact name"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Contact name is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="contactNumber"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="contactNumber"
                  variant="outlined"
                  type="text"
                  label="Contact number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Contact number is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
        </Grid>
        <Grid container className="!mt-6">
          <Grid container className="flex w-full justify-between">
            <Button
              onClick={() => handleChangeTab(3)}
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
