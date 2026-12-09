import { StudentFormProps } from "@/interface/student/student";
import {
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { ChevronRight } from "@mui/icons-material";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import CreateStudentPersonal from "@/network/api/authenticated/student/Create/CreateStudentPersonal";
import UpdateStudentPersonal from "@/network/api/authenticated/student/Update/UpdateStudentPersonal";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useRouter } from "next/router";
import moment from "moment";
import Loading from "@/components/Utilities/Loading";
import { fetchSocialList } from "@/redux/slice/other/socialListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import capitalizeFirstLetter from "@/components/Utilities/CapitalizeFirstLetter";

function DropDownForm({
  session,
  orgId,
  type,
  field,
  name,
  helpText,
  error,
  label,
  defualt,
}: any) {
  const dispatch = useDispatch<any>();
  const [data, setData] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await dispatch(
        fetchSocialList({
          session,
          orgId,
          type,
          limit: 0,
        })
      );
      if (!cancelled) {
        setData(result?.payload?.data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <TextField
      name={name}
      variant="outlined"
      type="text"
      label={label}
      value={field.value}
      onChange={field.onChange}
      fullWidth
      className="common-input"
      error={!!error}
      helperText={error ? helpText : null}
      size="small"
      select
    >
      <MenuItem value="">
        <em className="text-gray-400">Select {defualt}</em>
      </MenuItem>
      {data &&
        data.length > 0 &&
        data.map((row: any) => (
          <MenuItem key={row?.id} value={row?.id}>
            {row?.name}
          </MenuItem>
        ))}
    </TextField>
  );
}

export default function StudentPersonalForm({
  studentId,
  session,
  handleChangeTab,
  isCountFirst,
  handleFirst,
  orgId,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const course = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const division = useSelector((state: any) => state.batchStoreList.data);
  const status = useSelector((state: any) => state.studentStoreView.status);
  const initialFormValues = {
    uniqueId: "",
    registerNo: "",
    joiningDate: "",
    course: "",
    batch: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    birthPlace: "",
    nationality: "",
    rollNo: "",
    motherTougue: "",
    feeWaiverCategory: "",
    religion: "",
    caste: "",
    house: "",
    studentCategory: "",
    aadhaarNo: "",
    birthCertificate: "",
    migrationCertificate: "",
    casteCertificate: "",
    transferCertificate: "",
    markList: "",
    affidavit: "",
  };

  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const classId = watch("course");

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId: "",
        classId: classId?.length > 0 ? classId : studentDetails?.course,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  useEffect(() => {
    if (studentDetails) {
      setValue("uniqueId", studentDetails?.uniqueId ?? "");
      setValue("registerNo", studentDetails?.registerNo ?? "");
      setValue(
        "joiningDate",
        moment(studentDetails?.joiningDate).format("YYYY-MM-DD") ?? ""
      );
      setValue("course", studentDetails?.course ?? "");
      setValue("batch", studentDetails?.batch ?? "");
      setValue("firstName", studentDetails?.firstName ?? "");
      setValue("middleName", studentDetails?.middleName ?? "");
      setValue("lastName", studentDetails?.lastName ?? "");
      setValue("dob", studentDetails?.dob ?? "");
      setValue(
        "gender",
        studentDetails?.gender
          ? capitalizeFirstLetter(studentDetails.gender)
          : ""
      );
      setValue(
        "bloodGroup",
        studentDetails?.bloodGroup
          ? studentDetails.bloodGroup.toUpperCase()
          : ""
      );
      setValue("birthPlace", studentDetails?.birthPlace ?? "");
      setValue("nationality", studentDetails?.nationality ?? "");
      setValue("rollNo", studentDetails?.rollNo ?? "");
      setValue("motherTougue", studentDetails?.motherTougue ?? "");
      setValue(
        "feeWaiverCategory",
        studentDetails?.feeWaiverCategoryId
          ? studentDetails.feeWaiverCategoryId
          : ""
      );
      setValue(
        "religion",
        studentDetails?.religion ? studentDetails.religionId : ""
      );
      setValue("caste", studentDetails?.caste ? studentDetails.casteId : "");
      setValue("house", studentDetails?.house ? studentDetails.houseId : "");
      setValue(
        "studentCategory",
        studentDetails?.studentCategory ? studentDetails.studentCategoryId : ""
      );
      setValue("aadhaarNo", studentDetails?.aadhaarNo ?? "");
      setValue("birthCertificate", studentDetails?.birthCertificate ?? false);
      setValue(
        "migrationCertificate",
        studentDetails?.migrationCertificate ?? false
      );
      setValue("casteCertificate", studentDetails?.casteCertificate ?? false);
      setValue(
        "transferCertificate",
        studentDetails?.transferCertificate ?? false
      );
      setValue("markList", studentDetails?.markList ?? false);
      setValue("affidavit", studentDetails?.affidavit ?? false);
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "personal" }));
  };

  useEffect(() => {
    dispatch(
      fetchClassList({
        session,
        orgId: "",
        academicId: session?.academicId,
        isWithout: true,
      })
    );
    if (studentId) {
      getFormData();
    }
  }, []);

  useEffect(() => {
    if (studentId) {
      if (isCountFirst && !isNaN(studentDetails.count)) {
        handleChangeTab(studentDetails.count - 1);
        handleFirst();
      }
    }
  }, [studentDetails]);

  useEffect(() => {
    if (classId || studentDetails?.course) {
      getBatchList();
    }
  }, [classId, studentDetails?.course]);

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
        query: { tab: 1 },
      },
      undefined,
      { shallow: true }
    );
  };

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    setIsLoading(true);
    if (studentId) {
      try {
        const api = new UpdateStudentPersonal(studentId);
        api.input(
          "personal",
          data?.uniqueId,
          data?.registerNo,
          data?.joiningDate,
          data?.course,
          data?.batch,
          data?.firstName,
          data?.middleName,
          data?.lastName,
          data?.dob,
          data?.gender,
          data?.bloodGroup,
          data?.birthPlace,
          data?.nationality,
          data?.rollNo,
          data?.motherTougue,
          data?.feeWaiverCategory,
          data?.religion,
          data?.caste,
          data?.house,
          data?.studentCategory,
          data?.aadhaarNo,
          data?.birthCertificate,
          data?.migrationCertificate,
          data?.casteCertificate,
          data?.transferCertificate,
          data?.markList
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Personal Information updated successfully");
          handleChangeTab(1);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    } else {
      try {
        const api = new CreateStudentPersonal();
        api.input(
          "personal",
          data?.uniqueId,
          data?.registerNo,
          data?.joiningDate,
          data?.course,
          data?.batch,
          data?.firstName,
          data?.middleName,
          data?.lastName,
          data?.dob,
          data?.gender,
          data?.bloodGroup,
          data?.birthPlace,
          data?.nationality,
          data?.rollNo,
          data?.motherTougue,
          data?.feeWaiverCategory,
          data?.religion,
          data?.caste,
          data?.house,
          data?.studentCategory,
          data?.aadhaarNo,
          data?.birthCertificate,
          data?.migrationCertificate,
          data?.casteCertificate,
          data?.transferCertificate,
          data?.markList
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Personal Information created successfully");
          await changePage(`/student/form/${res?.data?.i}`);
          handleChangeTab(1);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
        setIsLoading(false);
      } catch (error: any) {
        setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
        setIsLoading(false);
      }
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
      {(studentId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            {/* <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="uniqueId"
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
            </Grid> */}
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="registerNo"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="registerNo"
                    variant="outlined"
                    type="text"
                    label="Register No *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Register no. is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="joiningDate"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="joiningDate"
                    variant="outlined"
                    type="date"
                    label="Joining Date *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Joining date is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="course"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="course"
                    variant="outlined"
                    select
                    label="Class *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Class is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Class</em>
                    </MenuItem>
                    {course?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row.id}>
                        {row.className}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="batch"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="batch"
                    variant="outlined"
                    select
                    disabled={!classId}
                    label="Division"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Division is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Division</em>
                    </MenuItem>
                    {division?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row.id}>
                        {row.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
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

            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="middleName"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="middleName"
                    variant="outlined"
                    type="text"
                    label="Middle Name"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={3} md={3} item>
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
                    // error={!!error}
                    // helperText={error ? "Last name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="dob"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="dob"
                    variant="outlined"
                    type="date"
                    label="Date Of Birth *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    inputProps={{
                      max: moment().format("YYYY-MM-DD"),
                    }}
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Date Of birth is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={3} md={3} item>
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

            <Grid xs={12} sm={3} md={3} item>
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
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="birthPlace"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="birthPlace"
                    variant="outlined"
                    type="text"
                    label="Birth Place"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "Birth place is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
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
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="rollNo"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="rollNo"
                    variant="outlined"
                    type="text"
                    label="Roll No."
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Roll no. is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="motherTougue"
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
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="feeWaiverCategory"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <DropDownForm
                    name="feeWaiverCategory"
                    helpText={"Fee Waiver category is required"}
                    error={error}
                    label={"Fee Waiver Category *"}
                    defualt={"Fee Waiver Category"}
                    field={field}
                    orgId={orgId}
                    session={session}
                    type={"feewaiver"}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="religion"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <DropDownForm
                    name="religion"
                    helpText={"Religion is required"}
                    error={error}
                    label={"Religion"}
                    defualt={"Religion"}
                    field={field}
                    orgId={orgId}
                    session={session}
                    type={"RELIGION"}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="caste"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <DropDownForm
                    name="caste"
                    helpText={"Caste is required"}
                    error={error}
                    label={"Caste"}
                    defualt={"Caste"}
                    field={field}
                    orgId={orgId}
                    session={session}
                    type={"CASTE"}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="house"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <DropDownForm
                    name="house"
                    helpText={"Fee Waiver category is required"}
                    error={error}
                    label={"House"}
                    defualt={"House"}
                    field={field}
                    orgId={orgId}
                    session={session}
                    type={"HOUSE"}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="studentCategory"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <DropDownForm
                    name="studentCategory"
                    helpText={"Student category is required"}
                    error={error}
                    label={"Student category"}
                    defualt={"Student category"}
                    field={field}
                    orgId={orgId}
                    session={session}
                    type={"CATEGORY"}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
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
            {/* <Grid xs={6} sm={2} md={2} item>
              <span className="text-black text-[12px] font-medium">
                Profile Image
              </span>
              <RemoteImageUpload
 toast={toast}
                session={session}
                url={process.env.APIURL}
                imageUrl={studentDetails?.image ? studentDetails?.image : ""}
                width={"100px"}
                height={"100px"}
                handleApi={getFormData}
                type={"STUDENT_IMAGE"}
                thumbnail={false}
                referenceId={studentDetails.id}
              />
            </Grid> */}
            <Grid xs={12} sm={12} md={12} item>
              <p>Document Submitted</p>
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="birthCertificate"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">
                        Birth Certificate
                      </span>
                    }
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="migrationCertificate"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">
                        Migration Certificate
                      </span>
                    }
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="casteCertificate"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">
                        Caste Certificate
                      </span>
                    }
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={3} md={3} item>
              <Controller
                name="transferCertificate"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">
                        Transfer Cerficate
                      </span>
                    }
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={2} md={2} item>
              <Controller
                name="markList"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">Mark List</span>
                    }
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={2} md={2} item>
              <Controller
                name="affidavit"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        className="custom-checkbox text-[10px]"
                      />
                    }
                    label={
                      <span className="text-black text-[12px]">Affidavit</span>
                    }
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              {/* <RemoteButton
                title="Cancel"
                onClick={handleClose}
                className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
                icon={<Close />}
                isForm={true}
              /> */}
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
