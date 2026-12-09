import { BatchFormProps } from "@/interface/batch/batch";
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Grid,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import UpdateBatch from "@/network/api/authenticated/batch/UpdateBatch";
import { toast } from "react-toastify";
import CreateBatch from "@/network/api/authenticated/batch/CreateBatch";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchStaffList,
  searchforlist,
} from "@/redux/slice/staff/staffListSlice";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";

export default function BatchForm({
  batchId,
  session,
  classId,
  orgId,
  handleClose,
  handleLoadApi,
}: BatchFormProps) {
  const dispatch = useDispatch<any>();
  const [isFirstEffectDone, setIsFirstEffectDone] = useState(false);
  const teacher = useSelector((state: any) => state.staffStoreList.data);
  const status = useSelector((state: any) => state.batchStoreView.status);
  const staffStatus = useSelector((state: any) => state.staffStoreList.status);
  const batchDetails = useSelector((state: any) => state.batchStoreView.data);
  const teacherSearch = useSelector(
    (state: any) => state.staffStoreList.search
  );
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(batchDetails.status ?? true);
  const initialFormValues = {
    name: "",
    startDate: "",
    endDate: "",
    maxNumberStudent: "",
    classTeacher: "",
    status: true,
  };
  const { control, handleSubmit, watch, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const startDate = watch("startDate");
  const endDate = watch("endDate");

  useEffect(() => {
    if (classId) {
      dispatch(
        fetchStaffList({ session, orgId, role: "TEACHER", t: "teacher" })
      ).then(() => {
        setIsFirstEffectDone(true);
      });
    }
  }, [teacherSearch]);

  useEffect(() => {
    if (isFirstEffectDone && batchDetails) {
      setValue("name", batchDetails.name ?? "");
      setValue("startDate", batchDetails.startDate ?? "");
      setValue("endDate", batchDetails.endDate ?? "");
      setValue("maxNumberStudent", batchDetails.maxNumberStudent ?? "");
      setValue("status", batchDetails?.status ?? true);
      setIsStatus(batchDetails?.status ?? true);
      setValue(
        "classTeacher",
        teacher?.filter(
          (row: any) => row?.userId === batchDetails.classTeacherId
        )[0] ?? ""
      );
    }
  }, [isFirstEffectDone, batchDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (batchId) {
      try {
        const api = new UpdateBatch(batchId);
        api.input(
          orgId,
          classId,
          data?.name,
          data?.startDate,
          data?.endDate,
          data?.maxNumberStudent,
          data?.classTeacher?.userId,
          data?.status
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Division updated successfully");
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
        const api = new CreateBatch();
        api.input(
          orgId,
          classId,
          data?.name,
          data?.startDate,
          data?.endDate,
          data?.maxNumberStudent,
          data?.classTeacher?.userId,
          data?.status
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Division created successfully");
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

  return (
    <div className="p-[30px]">
      {staffStatus !== "loading" && status !== "loading" ? (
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
                    label="Division Name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Division Name is required" : null}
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
                    onChange={field.onChange}
                    inputProps={{
                      max: endDate,
                    }}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    fullWidth
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Start Date is required" : null}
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
                    size="small"
                    error={!!error}
                    helperText={error ? "End Date is required" : null}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="maxNumberStudent"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="maxNumberStudent"
                    variant="outlined"
                    type="number"
                    label="Max No. of Student *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Max No. of Student is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="classTeacher"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <Autocomplete
                    {...field}
                    options={teacher || []}
                    getOptionLabel={(option) => option.name || ""}
                    onChange={(event, newValue) => field.onChange(newValue)}
                    value={field.value || null}
                    onInputChange={(event, value) => {
                      dispatch(searchforlist(value));
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        name="classTeacher"
                        variant="outlined"
                        label="Class Teacher *"
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Class Teacher is required" : null}
                        size="small"
                      />
                    )}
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
        <RemoteThumbanailShimmer className="!mb-0" height={260} />
      )}
    </div>
  );
}
