import { StudentFormProps } from "@/interface/student/student";
import {
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";

export default function StudentContactForm({
  studentDetails,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isPresentAddress, setPresentAddress] = useState(false);
  const dispatch = useDispatch<any>();
  const initialFormValues = {
    presentAddress: "",
    permanentAddress: "",
    city: "",
    pinCode: "",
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
      setValue("presentAddress", studentDetails?.presentAddress ?? "");
      setValue("permanentAddress", studentDetails?.permanentAddress ?? "");
      setValue("city", studentDetails?.city ?? "");
      setValue("pinCode", studentDetails?.pincode ?? "");
      setValue("country", studentDetails?.country ?? "");
      setValue("state", studentDetails?.state ?? "");
      setValue("phoneNumber", studentDetails?.phone ?? "");
      setValue("mobileNumber", studentDetails?.mobile ?? "");
      setValue("email", studentDetails?.email ?? "");
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails: any = { ...studentDetails };
      updateDetails.presentAddress = data?.presentAddress ?? "";
      updateDetails.pinCode = data?.pincode ?? "";
      updateDetails.country = data?.country ?? "";
      updateDetails.state = data?.state ?? "";
      updateDetails.phoneNumber = data?.phone ?? "";
      updateDetails.mobileNumber = data?.mobile ?? "";
      updateDetails.email = data?.email ?? "";

      dispatch(assignStudentData(updateDetails));
      handleChangeTab(2);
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
              name="pinCode"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="pinCode"
                  variant="outlined"
                  type="text"
                  label="Pin Code"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Pin code is required" : null}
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
                  label="Phone Number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="email"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="email"
                  variant="outlined"
                  type="email"
                  label="Email"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={4} md={4} item>
            <Controller
              name="presentAddress"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="presentAddress"
                  variant="outlined"
                  type="text"
                  label="Present address *"
                  multiline
                  rows={3}
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Present address is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {!isPresentAddress && (
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="permanentAddress"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="permanentAddress"
                    variant="outlined"
                    type="text"
                    label="Permanent address"
                    multiline
                    rows={3}
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
          )}
          <Grid xs={6} sm={4} md={4} item>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isPresentAddress}
                  onChange={(e) => setPresentAddress(e.target.checked)}
                  color="primary"
                  className="custom-checkbox text-[10px]"
                />
              }
              label={
                <span className="text-black text-[12px]">
                  Is <span className="underline">present</span> same as
                  <span className="underline"> permanent address</span>
                </span>
              }
            />
          </Grid>
        </Grid>
        <Grid container className="!mt-6">
          <Grid container className="flex w-full justify-between">
            <Button
              onClick={() => handleChangeTab(0)}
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
