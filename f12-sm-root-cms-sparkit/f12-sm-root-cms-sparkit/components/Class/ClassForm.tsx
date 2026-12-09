import { ClassFormProps } from "@/interface/class/class";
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
import UpdateClass from "@/network/api/authenticated/class/UpdateClass";
import { toast } from "react-toastify";
import CreateClass from "@/network/api/authenticated/class/CreateClass";
import { useDispatch, useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import { useRouter } from "next/router";

function isNumber(number: string) {
  const regex = /^\d+$/;
  if(number === "") return true;
  return regex.test(number);
}

export default function ClassForm({
  classId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: ClassFormProps) {
  const [isClick, setIsClick] = useState(false);
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const classDetails = useSelector((state: any) => state.classStoreView.data);
  const [statusOverride, setStatusOverride] = useState<{
    source: any;
    value: boolean;
  } | null>(null);
  const isStatus =
    statusOverride !== null && statusOverride.source === classDetails
      ? statusOverride.value
      : (classDetails?.status ?? true);
  const academic = useSelector((state: any) => state.academicStoreList.data);
  const status = useSelector((state: any) => state.classStoreView.status);
  const initialFormValues = {
    className: "",
    classCode: "",
    status: "",
    attendanceType: "",
    minAttendence: "",
    totalWorkingDays: "",
    syllabusName: "",
    description: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (classDetails) {
      setValue("academicId", classDetails.academicId ?? "");
      setValue("className", classDetails.className ?? "");
      setValue("classCode", classDetails.classCode ?? "");
      setValue(
        "attendanceType",
        classDetails?.attendenceType?.toUpperCase() ?? ""
      );
      setValue("minAttendence", classDetails.minAttendence ?? "");
      setValue("totalWorkingDays", classDetails.totalWorkingDays ?? "");
      setValue("syllabusName", classDetails.syllabusName ?? "");
      setValue("description", classDetails.description ?? "");
      setValue("status", classDetails.status ?? true);
    }
  }, [classDetails, setValue]);

  useEffect(() => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  }, []);

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (classId) {
      try {
        const api = new UpdateClass(classId);
        api.input(
          orgId,
          data?.academicId,
          data?.className,
          data?.classCode,
          data?.attendanceType,
          data?.minAttendence,
          data?.totalWorkingDays,
          data?.syllabusName,
          data?.status,
          data?.description
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Class updated successfully");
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
        const api = new CreateClass();
        api.input(
          orgId,
          data?.academicId,
          data?.className,
          data?.classCode,
          data?.attendanceType,
          data?.minAttendence,
          data?.totalWorkingDays,
          data?.syllabusName,
          data?.status,
          data?.description
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          changePage(`/class/${res?.data?.i}/`);
          handleClose();
          toast.success("Class created successfully");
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
      {(classId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="className"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="className"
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
                name="academicId"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="academicId"
                    variant="outlined"
                    select
                    label="Academic Year*"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Academic Year is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Academic Year</em>
                    </MenuItem>
                    {academic?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row.id}>
                        {row.startYear} - {row.endYear}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="classCode"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="classCode"
                    variant="outlined"
                    type="text"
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
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="attendanceType"
                control={control}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="attendanceType"
                    variant="outlined"
                    select
                    label="Attendance Type"
                    value={field.value ?? "defualt"}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Type</em>
                    </MenuItem>
                    <MenuItem value="ONLINE">Online</MenuItem>
                    <MenuItem value="OFFLINE">Offline</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="minAttendence"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="minAttendence"
                    variant="outlined"
                    type="text"
                    label="Minimum Attendance *"
                    value={field.value}
                    onChange={(e) => {
                      if (isNumber(e.target.value)) field.onChange(e);
                    }}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Minimum Attendance is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="totalWorkingDays"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="totalWorkingDays"
                    variant="outlined"
                    type="text"
                    label="Total Working Days *"
                    value={field.value}
                    onChange={(e) => {
                      if (isNumber(e.target.value)) field.onChange(e);
                    }}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Total Working Days is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="syllabusName"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="syllabusName"
                    variant="outlined"
                    type="text"
                    label="Syllabus Name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Syllabus Name is required" : null}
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
                            source: classDetails,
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
            <Grid sm={12} md={12} item>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    name="description"
                    variant="outlined"
                    type="text"
                    label="Description"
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
        <RemoteThumbanailShimmer height={360} />
      )}
    </div>
  );
}
