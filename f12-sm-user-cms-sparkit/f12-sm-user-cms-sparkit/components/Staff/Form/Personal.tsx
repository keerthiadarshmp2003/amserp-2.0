import RemoteButton from "@/components/RemoteService/RemoteButton";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import Loading from "@/components/Utilities/Loading";
import { ChevronRight } from "@mui/icons-material";
import { Button, Grid, MenuItem, TextField } from "@mui/material";
import { useRouter } from "next/router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";

export default function StaffPersonalForm({
  staffId,
  session,
  handleChangeTab,
  isCountFirst,
  handleFirst,
  orgId,
}: any) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch<any>();
  const router = useRouter();

  const initialFormValues = {
    firstName: "",
    lastName: "",
    uniqueId: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    nationality: "",
    motherTongue: "",
    aadhaarNo: "",
  };

  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const onSubmit = handleSubmit((data: any) => {
    // handleFormApi(data);
    handleChangeTab();
  });

  return (
    <div className="p-[30px] ">
      {(staffId ? false : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="firstName"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="firstName"
                    variant="outlined"
                    type="text"
                    label="First Name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "First name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="lastName"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="lastName"
                    variant="outlined"
                    type="text"
                    label="Last Name"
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
                name="Unique Id"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="uniqueId"
                    variant="outlined"
                    type="text"
                    label="Unique Id *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Unique id is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="Date Of Birth"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="DateOfBirth"
                    variant="outlined"
                    type="date"
                    label="Date Of Birth *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Date of birth is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="gender"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="gender"
                    variant="outlined"
                    select
                    label="Gender *"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Gender is required" : null}
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Gender</em>
                    </MenuItem>
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="bloodGroup"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="bloodGroup"
                    variant="outlined"
                    select
                    label="Blood Group"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    // error={!!error}
                    // helperText={error ? "Blood group is required" : null}
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Blood Group</em>
                    </MenuItem>
                    <MenuItem value="A+">A+ve</MenuItem>
                    <MenuItem value="B+">B+Ve</MenuItem>
                    <MenuItem value="O+">O+ve</MenuItem>
                    <MenuItem value="A-">A-ve</MenuItem>
                    <MenuItem value="B-">B-Ve</MenuItem>
                    <MenuItem value="O-">O-ve</MenuItem>
                    <MenuItem value="AB+">AB+ve</MenuItem>
                    <MenuItem value="AB-">AB-Ve</MenuItem>
                    <MenuItem value="OTHER">Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="nationality"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="nationality"
                    variant="outlined"
                    type="text"
                    label="Nationality"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "Nationality is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="motherTongue"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="motherTougue"
                    variant="outlined"
                    type="text"
                    label="Mother Tougue"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "Mother tougue is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="aadhaarNo"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="aadhaarNo"
                    variant="outlined"
                    type="text"
                    label="Aadhaar No. *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Aadhaar no. is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

          </Grid>
          
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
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
    </div>
  );
}
