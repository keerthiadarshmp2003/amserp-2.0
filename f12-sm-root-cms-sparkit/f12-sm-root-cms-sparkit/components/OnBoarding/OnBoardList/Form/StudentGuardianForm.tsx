import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import Loading from "@/components/Utilities/Loading";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";
import RemoteButton from "@/components/RemoteService/RemoteButton";

export default function StudentGuardianForm({
  studentDetails,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const dispatch = useDispatch<any>();
  const initialFormValues = {
    name: "",
    relation: "",
    education: "",
    occupation: "",
    income: "",
    address: "",
    city: "",
    country: "",
    state: "",
    phoneNumber: "",
    mobileNumber: "",
    email: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("name", studentDetails?.guardianName ?? "");
      setValue("relation", studentDetails?.relation ?? "");
      setValue("education", studentDetails?.education ?? "");
      setValue("occupation", studentDetails?.occupation ?? "");
      setValue("income", studentDetails?.income ?? "");
      setValue("address", studentDetails?.guardianAddress ?? "");
      setValue("city", studentDetails?.guardianCity ?? "");
      setValue("country", studentDetails?.guardianCountry ?? "");
      setValue("state", studentDetails?.guardianState ?? "");
      setValue("phoneNumber", studentDetails?.parentPhoneNumber ?? "");
      setValue("mobileNumber", studentDetails?.guardianMobile ?? "");
      setValue("email", studentDetails?.guardianEmail ?? "");
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails: any = { ...studentDetails };
      updateDetails.guardianName = data?.name ?? "";
      updateDetails.relation = data?.relation ?? "";
      updateDetails.education = data?.education ?? "";
      updateDetails.occupation = data?.occupation ?? "";
      updateDetails.income = data?.income ?? "";
      updateDetails.guardianAddress = data?.guardianAddress ?? "";
      updateDetails.guardianCity = data?.guardianCity ?? "";
      updateDetails.guardianCountry = data?.guardianCountry ?? "";
      updateDetails.guardianState = data?.guardianState ?? "";
      updateDetails.parentPhoneNumber = data?.phoneNumber ?? "";
      updateDetails.guardianMobile = data?.mobileNumber ?? "";
      updateDetails.guardianEmail = data?.email ?? "";

      dispatch(assignStudentData(updateDetails));
      handleChangeTab(3);
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
      <form className="p-[10px]" onSubmit={onSubmit}>
        <Grid container spacing={3}>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="name"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="name"
                  variant="outlined"
                  type="text"
                  label="Name *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Name is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="relation"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="relation"
                  variant="outlined"
                  type="text"
                  label="Relation *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Relation is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="education"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="education"
                  variant="outlined"
                  type="text"
                  label="Education"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Education is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="occupation"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="occupation"
                  variant="outlined"
                  type="text"
                  label="Occupation"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Occupation is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="income"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="income"
                  variant="outlined"
                  type="text"
                  label="Income"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Income is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="phoneNumber"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="phoneNumber"
                  variant="outlined"
                  type="text"
                  label="Phone number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Phone number is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="mobileNumber"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="mobileNumber"
                  variant="outlined"
                  type="text"
                  label="Mobile number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Mobile number is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="email"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="email"
                  variant="outlined"
                  type="email"
                  label="Email *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Email is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="city"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="city"
                  variant="outlined"
                  type="text"
                  label="City"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "City is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="country"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="country"
                  variant="outlined"
                  type="text"
                  label="Country"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Country is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="state"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="state"
                  variant="outlined"
                  type="text"
                  label="State"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "State is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={6} md={6} item>
            <Controller
              name="address"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="address"
                  variant="outlined"
                  type="text"
                  label="Address"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Address is required" : null}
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
              onClick={() => handleChangeTab(1)}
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
    </div>
  );
}
