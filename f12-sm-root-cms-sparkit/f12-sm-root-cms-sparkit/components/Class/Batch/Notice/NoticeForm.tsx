import { NoticeFormProps } from "@/interface/notice/notice";
import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import UpdateNotice from "@/network/api/authenticated/notice/UpdateNotice";
import { toast } from "react-toastify";
import CreateNotice from "@/network/api/authenticated/notice/CreateNotice";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";

export default function NoticeForm({
  noticeId,
  session,
  orgId,
  classId,
  divisionId,
  handleClose,
  handleLoadApi,
}: NoticeFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const noticeDetails = useSelector((state: any) => state.noticeStoreView.data);
  const [publicOverride, setPublicOverride] = useState<{
    source: any;
    value: boolean;
  } | null>(null);
  const isPublic =
    publicOverride !== null && publicOverride.source === noticeDetails
      ? publicOverride.value
      : (noticeDetails?.isPublic ?? true);
  const status = useSelector((state: any) => state.noticeStoreView.status);
  const initialFormValues = {
    name: "",
    severity: "",
    isPublic: "",
    status: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (noticeDetails) {
      setValue("message", noticeDetails.message ?? "");
      setValue("severity", noticeDetails.severity ?? "");
      setValue("status", noticeDetails?.status ?? true);
      setValue("isPublic", noticeDetails?.isPublic ?? true);
    }
  }, [noticeDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (noticeId) {
      try {
        const api = new UpdateNotice(noticeId);
        api.input(
          orgId,
          data?.message,
          data?.severity,
          data?.status,
          data?.isPublic,
          classId,
          divisionId
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Notice updated successfully");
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
        const api = new CreateNotice();
        api.input(
          orgId,
          data?.message,
          data?.severity,
          data?.status,
          data?.isPublic,
          classId,
          divisionId
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Notice created successfully");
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
      {(noticeId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={4}>
            <Grid xs={12} sm={12} md={12} item>
              <Controller
                name="message"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="message"
                    variant="outlined"
                    type="text"
                    label="Message *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    multiline
                    rows={3}
                    error={!!error}
                    helperText={error ? "Message is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={12} md={12} item>
              <Controller
                name="severity"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="severity"
                    variant="outlined"
                    select
                    label="Severity *"
                    value={field.value ?? "defualt"}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Severity is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Severity</em>
                    </MenuItem>
                    <MenuItem value="LOW">Low</MenuItem>
                    <MenuItem value="MEDIUM">Medium</MenuItem>
                    <MenuItem value="HIGH">Hign</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            {/* <Grid item md={6} sm={6} className="-mt-3">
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
            </Grid> */}
            <Grid item md={6} sm={6} className="-mt-3">
              <p className="-mt-3 text-[#717171] text-[12px]">Is Public</p>
              <FormControlLabel
                control={
                  <Controller
                    name="isPublic"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Checkbox
                        color="primary"
                        name="isPublic"
                        className="common-input custom-checkbox"
                        checked={value}
                        size="small"
                        onChange={(e: any) => {
                          onChange(e);
                          setPublicOverride({
                            source: noticeDetails,
                            value: !isPublic,
                          });
                        }}
                      />
                    )}
                  />
                }
                label={<p>{isPublic ? "Public" : "Not Public"}</p>}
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
