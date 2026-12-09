import { StaffFormProps } from "@/interface/staff/staff";
import { CircularProgress, Grid, MenuItem, TextField } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../RemoteService/RemoteButton";
import { Close, Edit, Save } from "@mui/icons-material";
import UpdateStaff from "@/network/api/authenticated/staff/UpdateStaff";
import { toast } from "react-toastify";
import CreateStaff from "@/network/api/authenticated/staff/CreateStaff";
import { useDispatch, useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import "react-toastify/dist/ReactToastify.css";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import CheckUserPhoneNumber from "@/network/api/authenticated/util/CheckUser";
import formatPhoneNumber from "../Utilities/FormatPhoneNumber";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { fetchRoleList } from "@/redux/slice/role-management/roleListSlice";

function validateEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export default function StaffForm({
  staffId,
  session,
  handleClose,
  handleLoadApi,
}: StaffFormProps) {
  const dispatch = useDispatch<any>();

  const [isClick, setIsClick] = useState(false);
  const staffDetails = useSelector((state: any) => state.staffStoreView.data);
  const status = useSelector((state: any) => state.staffStoreView.status);

  const roleList = useSelector(
    (state: any) => state.roleManagementStoreList.data
  );
  const initialFormValues = {
    name: "",
    phoneNumber: "",
    email: "",
    role: "",
    address: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });
  const [checkingPhoneNumber, setCheckingPhoneNumber] = useState(false);

  useEffect(() => {
    if (staffDetails) {
      setValue("name", staffDetails.user?.n ?? "");
      setValue("phoneNumber", staffDetails.user?.pn ?? "");
      setValue("email", staffDetails.user?.e ?? "");
      setValue("role", staffDetails.role?.toString() ?? "");
      setValue("address", staffDetails?.user?.a ?? "");
    }
  }, [staffDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (staffId) {
      try {
        const api = new UpdateStaff(staffDetails?.userId, staffId);
        api.input(
          data?.orgId,
          data?.name,
          data?.phoneNumber,
          data?.role,
          data?.email,
          data?.address
        );

        const res = await api.fetch(session);
        if (res.success) {
          await setIsClick(false);
          await handleLoadApi();
          await handleClose();
          await toast.success("Staff updated successfully");
        } else {
          await setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    } else {
      try {
        const api = new CreateStaff();
        api.input(
          data?.orgId,
          data?.name,
          data?.phoneNumber,
          data?.role,
          data?.email,
          data?.address
        );

        const res = await api.fetch(session);
        if (res.success) {
          await setIsClick(false);
          await handleLoadApi();
          await handleClose();
          await toast.success("Staff created successfully");
        } else {
          await setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
      } catch (error: any) {
        await setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
      }
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  const checkPhoneNumber = async (phoneNumber: string) => {
    if (phoneNumber) {
      setCheckingPhoneNumber(true);
      try {
        const api = new CheckUserPhoneNumber();
        api.input(phoneNumber);
        const res = await api.fetch(session);
        setValue("name", res.data.n);
        setCheckingPhoneNumber(false);
      } catch (error) {
        setCheckingPhoneNumber(false);
      }
    }
  };

  const getList = () => {
    dispatch(
      fetchRoleList({
        session,
        //  limit: 20,
      })
    );
  };

  useEffect(() => {
    if (process.env.ROLE_HANDLER === "db") {
      getList();
    }
  }, []);

  return (
    <div className="p-[30px]">
      {(staffId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid sm={6} md={6} item>
              <Controller
                name="phoneNumber"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <PhoneInput
                      country={"in"}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(formatPhoneNumber(value));
                        if (value.length === 12) {
                          checkPhoneNumber(value);
                        }
                      }}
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
                        name: "phoneNumber",
                        required: false,
                        className: "common-input",
                      }}
                      specialLabel="Phone Number *"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Phone Number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>
            <Grid sm={6} md={6} item>
              <Controller
                name="name"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <div className="flex justifyContent-between items-center">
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
                    {checkingPhoneNumber && (
                      <CircularProgress
                        sx={{ color: "#208130" }}
                        size={20}
                        className="ml-2"
                      />
                    )}
                  </div>
                )}
              />
            </Grid>

            <Grid sm={6} md={6} item>
              <Controller
                name="email"
                control={control}
                rules={{
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="email"
                    variant="outlined"
                    type="text"
                    label="Email *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? error.message : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            {
              /// check handler :::
              process.env.ROLE_HANDLER === "db" ? (
                <Grid sm={6} md={6} item>
                  <Controller
                    name="role"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="role"
                        variant="outlined"
                        select
                        label="Role *"
                        value={field.value ?? "default"}
                        onChange={field.onChange}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Role is required" : null}
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Role</em>
                        </MenuItem>
                        {roleList.map((row: any, index: number) => {
                          return (
                            <MenuItem key={index} value={`${row.reference}`}>{row.name}</MenuItem>
                          );
                        })}
                      </TextField>
                    )}
                  />
                </Grid>
              ) : (
                <Grid sm={6} md={6} item>
                  <Controller
                    name="role"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="role"
                        variant="outlined"
                        select
                        label="Role *"
                        value={field.value ?? "default"}
                        onChange={field.onChange}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Role is required" : null}
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Role</em>
                        </MenuItem>
                        <MenuItem value="ADMIN">Administrator</MenuItem>
                        <MenuItem value="OFFICE_STAFF">Office Staff</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>
              )
            }
            <Grid sm={12} md={12} item>
              <Controller
                name="address"
                control={control}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="address"
                    variant="outlined"
                    type="text"
                    label="Address"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    multiline
                    rows={3}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              <RemoteButton
                title="Cancel"
                onClick={handleClose}
                className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
                isForm={true}
              />
              <RemoteButton
                disabled={isClick}
                submit={true}
                isForm={true}
                title="Save"
              />
            </Grid>
          </Grid>
        </form>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={290} />
      )}
    </div>
  );
}
