import { Grid, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../RemoteService/RemoteButton";
import UpdateStaff from "@/network/api/authenticated/staff/UpdateStaff";
import { toast } from "react-toastify";
import CreateStaff from "@/network/api/authenticated/staff/CreateStaff";
import { useSelector } from "react-redux";
import { GurdianFormProps } from "@/interface/gurdian/gurdian";
import "react-toastify/dist/ReactToastify.css";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";

export default function StaffForm({
  gurdianId,
  session,
  handleClose,
  handleLoadApi,
}: GurdianFormProps) {
  const [isClick, setIsClick] = useState(false);
  const gurdianDetails = useSelector((state: any) => state.staffStoreView.data);
  const status = useSelector((state: any) => state.staffStoreView.status);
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

  useEffect(() => {
    if (gurdianDetails) {
      setValue("name", gurdianDetails.user?.n ?? "");
      setValue("phoneNumber", gurdianDetails.user?.pn ?? "");
      setValue("email", gurdianDetails.user?.e ?? "");
      setValue("role", gurdianDetails.role ?? "");
      setValue("address", gurdianDetails.address ?? "");
    }
  }, [gurdianDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (gurdianId) {
      try {
        const api = new UpdateStaff(gurdianDetails?.userId, gurdianId);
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
          `+91-${data?.phoneNumber}`,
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

  return (
    <div className="p-[30px]">
      {(gurdianId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid sm={6} md={6} item>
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
            <Grid sm={6} md={6} item>
              <Controller
                name="phoneNumber"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="phoneNumber"
                    variant="outlined"
                    type="text"
                    label="Phone Number *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Phone Number is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid sm={6} md={6} item>
              <Controller
                name="email"
                control={control}
                rules={{ required: true }}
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
                    helperText={error ? "Email is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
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
                    value={field.value ?? "defualt"}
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
