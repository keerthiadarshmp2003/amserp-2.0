import { SubjectFormProps } from "@/interface/subject/subject";
import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../RemoteService/RemoteButton";
import { Close, Save } from "@mui/icons-material";
import UpdateSubject from "@/network/api/authenticated/subject/UpdateSubject";
import { toast } from "react-toastify";
import CreateSubject from "@/network/api/authenticated/subject/CreateSubject";
import { useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";

export default function FeeWaiverForm({
  subjectId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: SubjectFormProps) {
  const [isClick, setIsClick] = useState(false);
  const subjectDetails = useSelector(
    (state: any) => state.subjectStoreView.data
  );
  const [statusOverride, setStatusOverride] = useState<{
    source: any;
    value: boolean;
  } | null>(null);
  const isStatus =
    statusOverride !== null && statusOverride.source === subjectDetails
      ? statusOverride.value
      : (subjectDetails?.status ?? false);
  const status = useSelector((state: any) => state.subjectStoreView.status);
  const initialFormValues = {
    name: "",
    code: "",
    endDate: "",
    status: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (subjectDetails) {
      setValue("name", subjectDetails.name ?? "");
      setValue("code", subjectDetails.code ?? "");
      setValue("status", subjectDetails?.status ?? true);
    }
  }, [subjectDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (subjectId) {
      try {
        const api = new UpdateSubject(subjectId);
        api.input(orgId, data?.name, data?.code, data?.status);
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Subject updated successfully");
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
        const api = new CreateSubject();
        api.input(orgId, data?.name, data?.code, data?.status);

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Subject created successfully");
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
      {(subjectId ? status !== "loading" : true) ? (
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
                name="code"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="code"
                    variant="outlined"
                    label="Code *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Code is required" : null}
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
                          setStatusOverride({
                            source: subjectDetails,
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
