import { Checkbox, FormControlLabel, Grid, TextField } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../RemoteService/RemoteButton";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import CreateRole from "@/network/api/authenticated/role-management/CreateRole";
import UpdateRole from "@/network/api/authenticated/role-management/UpdateRole";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";
import { fetchRoleView } from "@/redux/slice/role-management/roleViewSlice";

export default function RoleForm({
  roleId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: any) {
  const [isClick, setIsClick] = useState(false);
  const [statusOverride, setStatusOverride] = useState<{
    roleId: any;
    value: boolean;
  } | null>(null);

  const roleDetails = useSelector((state: any) => state.roleStoreView.data);
  const isStatus =
    statusOverride !== null && statusOverride.roleId === roleDetails?._id
      ? statusOverride.value
      : Boolean(roleDetails?.status);
  const status = useSelector((state: any) => state.roleStoreView.status);

  const initialFormValues = {
    name: "",
    reference: "",
  };

  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (roleId) {
      try {
        const api = new UpdateRole(roleId);
        api.input(data?.name, data?.reference, isStatus);

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          await handleLoadApi();
          await handleClose();
          toast.success("Role updated successfully");
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    } else {
      try {
        const api = new CreateRole();
        api.input(data?.name, data?.reference, isStatus);

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          await handleLoadApi();
          await handleClose();
          toast.success("Role created successfully");
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
      } catch (error: any) {
        setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
      }
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  useEffect(() => {
    if (roleId) {
      fetchRoleView({ session, id: roleId });
    }
  }, [roleId]);

  useEffect(() => {
    if (roleDetails) {
      setValue("name", roleDetails.name ?? "");
      setValue("reference", roleDetails.reference ?? "");
    }
  }, [roleDetails, setValue]);

  return (
    <div className="p-[30px]">
      {true ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={4}>
            <Grid xs={12} sm={6} md={6} item>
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

            <Grid item md={6} sm={6} className="-mt-3">
              <p className="-mt-3 text-[#717171] text-[12px]">Status</p>
              <FormControlLabel
                control={
                  <Controller
                    name="status"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Checkbox
                        color="primary"
                        name="status"
                        className="common-input custom-checkbox"
                        checked={isStatus}
                        size="small"
                        onChange={(e: any) => {
                          onChange(e);
                          setStatusOverride({
                            roleId: roleDetails?._id,
                            value: !isStatus,
                          });
                        }}
                      />
                    )}
                  />
                }
                label={<p>{isStatus ? "Active" : "Inactive"}</p>}
              />
            </Grid>

            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="reference"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="reference"
                    variant="outlined"
                    type="text"
                    label="Reference *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Reference is required" : null}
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
        <RemoteThumbanailShimmer className="!mb-0" height={200} />
      )}
    </div>
  );
}
