import { AcademicFormProps } from "@/interface/academic/academic";
import { Checkbox, FormControlLabel, Grid, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../RemoteService/RemoteButton";
import UpdateAcademic from "@/network/api/authenticated/academic/UpdateAcademic";
import { toast } from "react-toastify";
import CreateAcademic from "@/network/api/authenticated/academic/CreateAcademic";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";

export default function AcademicForm({
  academicId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: AcademicFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(false);
  const academicDetails = useSelector(
    (state: any) => state.academicStoreView.data
  );
  const status = useSelector((state: any) => state.academicStoreView.status);
  const initialFormValues = {
    name: "",
    startDate: "",
    endDate: "",
    status: "",
  };
  const { control, watch, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const startDate = watch("startDate");
  const endDate = watch("endDate");

  useEffect(() => {
    if (academicDetails) {
      setValue("name", academicDetails.name ?? "");
      setValue(
        "startDate",
        moment(academicDetails?.startDate).format("YYYY-MM-DD") ?? ""
      );
      setValue(
        "endDate",
        moment(academicDetails?.endDate).format("YYYY-MM-DD") ?? ""
      );
      setValue("status", academicDetails?.status ?? true);
      setIsStatus(academicDetails?.status ?? true);
    }
  }, [academicDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (academicId) {
      try {
        const api = new UpdateAcademic(academicId);
        api.input(
          orgId,
          data?.name,
          data?.startDate,
          data?.endDate,
          data?.status
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Academic updated successfully");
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
        const api = new CreateAcademic();
        api.input(
          orgId,
          data?.name,
          data?.startDate,
          data?.endDate,
          data?.status
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Academic created successfully");
        } else {
          setIsClick(false);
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
      {(academicId ? status !== "loading" : true) ? (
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

            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="startDate"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="startDate"
                    variant="outlined"
                    type="date"
                    label="Start Date *"
                    value={field.value}
                    inputProps={{
                      max: endDate,
                    }}
                    onChange={field.onChange}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Start Date is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="endDate"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="endDate"
                    variant="outlined"
                    type="date"
                    label="End Date *"
                    value={field.value}
                    onChange={field.onChange}
                    inputProps={{
                      min: startDate,
                    }}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "End Date is required" : null}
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
                        checked={value}
                        size="small"
                        onChange={(e: any) => {
                          onChange(e);
                          setIsStatus(!isStatus);
                        }}
                      />
                    )}
                  />
                }
                label={<p>{isStatus ? "Active" : "Inactive"}</p>}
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
