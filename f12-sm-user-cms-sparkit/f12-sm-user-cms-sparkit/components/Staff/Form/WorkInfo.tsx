import RemoteButton from "@/components/RemoteService/RemoteButton";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import formatPhoneNumber from "@/components/Utilities/FormatPhoneNumber";
import Loading from "@/components/Utilities/Loading";
import { ChevronRight } from "@mui/icons-material";
import { Button, Grid, MenuItem, TextField } from "@mui/material";
import { useRouter } from "next/router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

import { useDispatch } from "react-redux";

export default function StaffWorkInfoForm({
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
    branch: "",
    dateOfJoining: "",
    employeeId: "",
    workMobile: "",
    workEmail: "",
    department: "",
    jobPosition: "",
    managerName: "",
    employmentStatus: "",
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
                name="Branch"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="Branch"
                    variant="outlined"
                    type="text"
                    label="Branch *"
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

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="Employee Id"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="employeeId"
                    variant="outlined"
                    type="text"
                    label="Employee Id *"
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
                name="mobileNumber"
                control={control}
                rules={{
                  required: true,
                }}
                defaultValue=""
                render={({ field, fieldState: { error } }) => (
                  <>
                    <PhoneInput
                      country={"in"}
                      value={field.value}
                      onChange={(value) =>
                        field.onChange(formatPhoneNumber(value))
                      }
                      containerStyle={{ width: "100%" }}
                      inputStyle={{
                        width: "100%",
                        height: "40px",
                        padding: "10px",
                        borderColor: "#c8e1dd",
                        borderWidth: ".5px",
                        borderRadius: "5px",
                        paddingLeft: "45px",
                      }}
                      dropdownStyle={{
                        width: "auto",
                        padding: "10px",
                      }}
                      inputProps={{
                        name: "mobileNumber",
                        required: false,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Mobile Number *"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Mobile number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="email"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="Email"
                    variant="outlined"
                    type="text"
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

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="department"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="department"
                    variant="outlined"
                    select
                    label="Department *"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Department is required" : null}
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Department</em>
                    </MenuItem>
                    <MenuItem value="Male">Department 1</MenuItem>
                    <MenuItem value="Female">Department 2</MenuItem>
                    <MenuItem value="Other">Department 3</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="Job Position"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="jobPosition"
                    variant="outlined"
                    select
                    label="Job Position"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    // error={!!error}
                    // helperText={error ? "Blood group is required" : null}
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Position</em>
                    </MenuItem>
                    <MenuItem value="A+">Position 1</MenuItem>
                    <MenuItem value="B+">Position 2</MenuItem>
                    <MenuItem value="O+">Position 3</MenuItem>
                    <MenuItem value="A-">Position 4</MenuItem>
                    <MenuItem value="B-">Position 5</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid xs={12} sm={4} md={4} item>
              <Controller
                name="manager"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="manager"
                    variant="outlined"
                    type="text"
                    label="Manager"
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
                name="employmentStatus"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="employmentStatus"
                    variant="outlined"
                    select
                    label="Employment Status"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    // error={!!error}
                    // helperText={error ? "Blood group is required" : null}
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Employment status</em>
                    </MenuItem>
                    <MenuItem value="A+">Full Time</MenuItem>
                    <MenuItem value="B+">Part time </MenuItem>
                  </TextField>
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
