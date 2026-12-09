import { StudentFormProps } from "@/interface/student/student";
import {
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import CreateStudentGuardian from "@/network/api/authenticated/student/Create/CreateStudentGuardian";
import UpdateStudentGuardian from "@/network/api/authenticated/student/Update/UpdateStudentGuardian";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useRouter } from "next/router";
import Loading from "@/components/Utilities/Loading";
import PhoneInput from "react-phone-input-2";
import formatPhoneNumber from "@/components/Utilities/FormatPhoneNumber";
import CheckUserPhoneNumber from "@/network/api/authenticated/other/util/CheckUser";

export default function StudentGuardianForm({
  studentId,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingPhoneNumber, setCheckingPhoneNumber] = useState(false);

  const dispatch = useDispatch<any>();
  const router = useRouter();
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const course = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const initialFormValues = {
    name: "",
    relation: "",
    education: "",
    occupation: "",
    income: "",
    address: "",
    city: "",
    country: "",
    state: "",
    phoneNumber: "",
    mobileNumber: "",
    email: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("name", studentDetails?.guardianName ?? "");
      setValue("relation", studentDetails?.guardianRelation ?? "");
      setValue("education", studentDetails?.guardianEducation ?? "");
      setValue("occupation", studentDetails?.guardianOccupation ?? "");
      setValue("income", studentDetails?.guardianIncome ?? "");
      setValue("address", studentDetails?.guardianAddress ?? "");
      setValue("city", studentDetails?.guardianCity ?? "");
      setValue("country", studentDetails?.guardianCountry ?? "");
      setValue("state", studentDetails?.guardianState ?? "");
      setValue("phoneNumber", studentDetails?.guardianPhoneNumber ?? "");
      setValue("mobileNumber", studentDetails?.guardianMobileNumber ?? "");
      setValue("email", studentDetails?.guardianEmail ?? "");
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "guardian" }));
  };

  useEffect(() => {
    if (studentDetails) {
      getFormData();
    }
  }, []);

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
        query: { tab: 2 },
      },
      undefined,
      { shallow: true }
    );
  };

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    setIsLoading(true);
    if (studentDetails) {
      try {
        const api = new UpdateStudentGuardian(studentId);
        api.input(
          "guardian",
          studentId,
          data?.name,
          data?.relation,
          data?.education,
          data?.occupation,
          data?.income,
          data?.address,
          data?.city,
          data?.country,
          data?.state,
          data?.phoneNumber,
          data?.mobileNumber,
          data?.email
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("guardian Information updated successfully");
          handleChangeTab(3);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
        setIsLoading(false);
      }
    } else {
      try {
        const api = new CreateStudentGuardian();
        api.input(
          "guardian",
          studentId,
          data?.name,
          data?.relation,
          data?.education,
          data?.occupation,
          data?.income,
          data?.address,
          data?.city,
          data?.country,
          data?.state,
          data?.phoneNumber,
          data?.mobileNumber,
          data?.email
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Guardian Information created successfully");
          handleChangeTab(3);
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

  return (
    <div className="p-[30px] ">
      {(studentId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid xs={6} sm={3} md={3} item>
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
                        className: "common-input mobile-special-input",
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
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="name"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <div className="flex items-center">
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
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="relation"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="relation"
                    variant="outlined"
                    type="text"
                    label="Relation *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Relation is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="education"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="education"
                    variant="outlined"
                    type="text"
                    label="Education"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Education is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="occupation"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="occupation"
                    variant="outlined"
                    type="text"
                    label="Occupation"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Occupation is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="income"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="income"
                    variant="outlined"
                    type="text"
                    label="Income"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Income is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="mobileNumber"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <PhoneInput
                      country={"in"}
                      value={field.value}
                      onChange={(value) =>
                        field.onChange(formatPhoneNumber(value))
                      }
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
                        name: "mobileNumber",
                        required: false,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Alternative Number"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Mobile Number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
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

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="city"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="city"
                    variant="outlined"
                    type="text"
                    label="City"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "City is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="country"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="country"
                    variant="outlined"
                    type="text"
                    label="Country"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Country is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="state"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="state"
                    variant="outlined"
                    type="text"
                    label="State"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "State is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={6} md={6} item>
              <Controller
                name="address"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="address"
                    variant="outlined"
                    type="text"
                    label="Address"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Address is required" : null}
                    size="small"
                    multiline
                    rows={3}
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container className="!mt-6">
            <Grid container className="flex w-full justify-between">
              <Button
                onClick={() => handleChangeTab(1)}
                className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
              >
                <ChevronLeft className="!mr-3" /> Back
              </Button>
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
