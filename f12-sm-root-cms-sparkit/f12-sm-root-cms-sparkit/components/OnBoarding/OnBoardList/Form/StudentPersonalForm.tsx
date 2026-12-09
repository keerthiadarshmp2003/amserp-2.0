import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import { ChevronRight } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import moment from "moment";
import Loading from "@/components/Utilities/Loading";
import { assignStudentData } from "@/redux/slice/onboarding/onboardingStudentDetails";

export default function StudentPersonalForm({
  studentDetails,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const dispatch = useDispatch<any>();
  const router = useRouter();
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
  };

  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      // setValue("uniqueId", studentDetails?.uniqueId ?? "");
      setValue("registerNo", studentDetails?.regNo ?? "");
      setValue("joiningDate", studentDetails?.joiningDate ?? "");
      setValue("course", studentDetails?.class ?? "");
      setValue("batch", studentDetails?.division ?? "");
      setValue("firstName", studentDetails?.firstName ?? "");
      setValue("middleName", studentDetails?.middleName ?? "");
      setValue("lastName", studentDetails?.lastName ?? "");
      setValue("dob", studentDetails?.dob ?? "");
      setValue("gender", studentDetails?.gender?.toUpperCase() ?? "");
      setValue("bloodGroup", studentDetails?.blood ?? "");
      setValue("birthPlace", studentDetails?.birthplace ?? "");
      setValue("nationality", studentDetails?.nationality ?? "");
      setValue("rollNo", studentDetails?.rollNo ?? "");
      setValue("motherTougue", studentDetails?.mothertongue ?? "");
      setValue("feeWaiverCategory", studentDetails?.feeWaiverCategory ?? "");
      setValue("religion", studentDetails?.religion?.toUpperCase() ?? "");
      setValue("caste", studentDetails?.caste?.toUpperCase() ?? "");
      setValue("house", studentDetails?.house ?? "");
      // setValue("studentCategory", studentDetails?.studentCategory ?? "");
      setValue("aadhaarNo", studentDetails?.aadhar ?? "");
      // setValue("birthCertificate", studentDetails?.birthCertificate ?? false);
      // setValue(
      //   "migrationCertificate",
      //   studentDetails?.migrationCertificate ?? false
      // );
      // setValue("casteCertificate", studentDetails?.casteCertificate ?? false);
      // setValue(
      //   "transferCertificate",
      //   studentDetails?.transferCertificate ?? false
      // );
      // setValue("markList", studentDetails?.markList ?? false);
    }
  }, [studentDetails, setValue]);

  const handleFormApi = async (data: any) => {
    if (studentDetails) {
      const updateDetails: any = { ...studentDetails };
      updateDetails.regNo = data?.registerNo ?? "";
      updateDetails.joiningDate =
        moment(data?.joiningDate).format("YYYY-MM-DD") ?? "";
      updateDetails.class = data?.course ?? "";
      updateDetails.division = data?.batch ?? "";
      updateDetails.firstName = data?.firstName ?? "";
      updateDetails.middleName = data?.middleName ?? "";
      updateDetails.lastName = data?.lastName ?? "";
      updateDetails.dob = data?.dob ?? "";
      updateDetails.gender = data?.gender?.toUpperCase() ?? "";
      updateDetails.blood = data?.bloodGroup ?? "";
      updateDetails.birthplace = data?.birthPlace ?? "";
      updateDetails.nationality = data?.nationality ?? "";
      updateDetails.mothertongue = data?.motherTougue ?? "";
      updateDetails.feeWaiverCategory = data?.feeWaiverCategory ?? "";
      updateDetails.religion = data?.religion?.toUpperCase() ?? "";
      updateDetails.caste = data?.caste?.toUpperCase() ?? "";
      updateDetails.house = data?.house ?? "";
      updateDetails.aadhar = data?.aadhaarNo ?? "";
      updateDetails.rollNo = data?.rollNo ?? "";

      dispatch(assignStudentData(updateDetails));
      handleChangeTab(1);
    }
  };

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px] ">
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
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="course"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="course"
                  variant="outlined"
                  type="text"
                  label="Course *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Course is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="batch"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="batch"
                  variant="outlined"
                  type="text"
                  label="Batch *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Batch is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="course"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="course"
                  variant="outlined"
                  select
                  label="Course *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Course is required" : null}
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Course</em>
                  </MenuItem>
                  {course?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row.id}>
                      {row.className}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid> */}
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
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="gender"
                  variant="outlined"
                  select
                  label="Gender"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  size="small"
                  // error={!!error}
                  // helperText={error ? "Gender is required" : null}
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Gender</em>
                  </MenuItem>
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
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
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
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
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="rollNo"
                  variant="outlined"
                  type="text"
                  label="Roll No. *"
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
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="feeWaiverCategory"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="feeWaiverCategory"
                  variant="outlined"
                  type="text"
                  label="Fee Waiver Category *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Fee Waiver category is required" : null}
                  size="small"
                  select
                >
                  <MenuItem value="">
                    <em className="text-gray-400">
                      Select Fee Waiver Category
                    </em>
                  </MenuItem>
                  <MenuItem value="GENERAL">General</MenuItem>
                  <MenuItem value="GENERAL-EWS">General(EWS)</MenuItem>
                  <MenuItem value="OBC">OBC</MenuItem>
                  <MenuItem value="OEC">OEC</MenuItem>
                  <MenuItem value="SC/ST">SC/ST</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </TextField>
              )}
            />
          </Grid> */}
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="feeWaiverCategory"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="feeWaiverCategory"
                  variant="outlined"
                  type="text"
                  label="Fee Waiver Category *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Fee Waiver Category is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="religion"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="religion"
                  variant="outlined"
                  type="text"
                  label="Religion"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Religion is required" : null}
                  size="small"
                  select
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Religion</em>
                  </MenuItem>
                  <MenuItem value="HINDUISM">Hinduism</MenuItem>
                  <MenuItem value="ISLAM">Islam</MenuItem>
                  <MenuItem value="CHRISTIANITY">Christianity</MenuItem>
                  <MenuItem value="SIKHISM">Sikhism</MenuItem>
                  <MenuItem value="BUDDHISM">Buddhism</MenuItem>
                  <MenuItem value="JAINISM">Jainism</MenuItem>
                  <MenuItem value="JUDAISM">Judaism</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </TextField>
              )}
            />
          </Grid> */}
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="religion"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="religion"
                  variant="outlined"
                  type="text"
                  label="Religion"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Religion is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>{" "}
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="caste"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="caste"
                  variant="outlined"
                  type="text"
                  label="Caste"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Religion is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="caste"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="caste"
                  variant="outlined"
                  type="text"
                  label="Caste"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Caste is required" : null}
                  size="small"
                  select
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Caste</em>
                  </MenuItem>
                  <MenuItem value="BRAHMIN">Brahmin</MenuItem>
                  <MenuItem value="NAMBUDIRI">Nambudiri</MenuItem>
                  <MenuItem value="KSHATRIYA">Kshatriya</MenuItem>
                  <MenuItem value="NAIR">Nair</MenuItem>
                  <MenuItem value="AMBALAVASI">Ambalavasi</MenuItem>
                  <MenuItem value="SYRIAN_CATHOLIC">Syrian Catholic</MenuItem>
                  <MenuItem value="LATIN_CATHOLIC">Latin Catholic</MenuItem>
                  <MenuItem value="CHRISTIAN">Christian</MenuItem>
                  <MenuItem value="THIYYA">Thiyya</MenuItem>
                  <MenuItem value="EZHAVA">Ezhava</MenuItem>
                  <MenuItem value="VISHWAKARMA">Vishwakarma</MenuItem>
                  <MenuItem value="MUSLIM">Muslim</MenuItem>
                  <MenuItem value="KANIYAN">Kaniyan</MenuItem>
                  <MenuItem value="KURICHYAN">Kurichyan</MenuItem>
                  <MenuItem value="NADAR">Nadar</MenuItem>
                  <MenuItem value="MANNAN">Mannan</MenuItem>
                  <MenuItem value="KURAVA">Kurava</MenuItem>
                  <MenuItem value="VANNAN">Vannan</MenuItem>
                  <MenuItem value="CHAKKALA">Chakkala</MenuItem>
                  <MenuItem value="KALINGA">Kalinga</MenuItem>
                  <MenuItem value="YADAV">Yadav</MenuItem>
                  <MenuItem value="KANI">Kani</MenuItem>
                  <MenuItem value="MALAARAYAN">Mala Arayan</MenuItem>
                  <MenuItem value="MALAVEEDAN">Mala Vedan</MenuItem>
                  <MenuItem value="MUTHUVAN">Muthuvan</MenuItem>
                  <MenuItem value="URALI">Urali</MenuItem>
                  <MenuItem value="PALIYAN">Paliyan</MenuItem>
                  <MenuItem value="MANNAN">Mannan</MenuItem>
                  <MenuItem value="ADIYAN">Adiyan</MenuItem>
                  <MenuItem value="IRULAR">Irular</MenuItem>
                  <MenuItem value="PANIYAN">Paniyan</MenuItem>
                  <MenuItem value="PULAYAN">Pulayan</MenuItem>
                  <MenuItem value="PARAVAN">Paravan</MenuItem>
                  <MenuItem value="MOOPAN">Moopan</MenuItem>
                  <MenuItem value="MALAPANDARAM">Mala Pandaram</MenuItem>
                  <MenuItem value="KURUMBAN">Kurumban</MenuItem>
                  <MenuItem value="MUDUGAN">Mudugan</MenuItem>
                  <MenuItem value="OTHERS">Others</MenuItem>
                </TextField>
              )}
            />
          </Grid> */}
          <Grid xs={6} sm={3} md={3} item>
            <Controller
              name="house"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="house"
                  variant="outlined"
                  type="text"
                  label="House"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "Religion is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="house"
              control={control}
              rules={{ required: false }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="house"
                  variant="outlined"
                  type="text"
                  label="House"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  // error={!!error}
                  // helperText={error ? "House is required" : null}
                  size="small"
                  select
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select House</em>
                  </MenuItem>
                  <MenuItem value="RED">Red</MenuItem>
                  <MenuItem value="YELLOW">Yellow</MenuItem>
                  <MenuItem value="GREEN">Green</MenuItem>
                  <MenuItem value="BLUE">Blue</MenuItem>
                </TextField>
              )}
            />
          </Grid> */}
          {/* <Grid xs={12} sm={3} md={3} item>
            <Controller
              name="studentCategory"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="studentCategory"
                  variant="outlined"
                  type="text"
                  label="Student Category *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Student category is required" : null}
                  size="small"
                  select
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select General</em>
                  </MenuItem>
                  <MenuItem value="GENERAL">General</MenuItem>
                </TextField>
              )}
            />
          </Grid> */}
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
            <RemoteButton
              disabled={false}
              submit={true}
              isForm={true}
              title={"Next"}
              className=""
              icon={<ChevronRight />}
            />
          </Grid>
        </Grid>
      </form>
    </div>
  );
}
