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
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import CreateStudentContact from "@/network/api/authenticated/student/Create/CreateStudentContact";
import UpdateStudentContact from "@/network/api/authenticated/student/Update/UpdateStudentContact";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useRouter } from "next/router";
import Loading from "@/components/Utilities/Loading";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import formatPhoneNumber from "@/components/Utilities/FormatPhoneNumber";

export default function StudentContactForm({
  studentId,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [presentAddressOverride, setPresentAddressOverride] = useState<{
    source: any;
    value: boolean;
  } | null>(null);
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const isPresentAddress =
    presentAddressOverride !== null &&
    presentAddressOverride.source === studentDetails
      ? presentAddressOverride.value
      : Boolean(studentDetails?.isPermanentAddress);
  const course = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const initialFormValues = {
    presentAddress: "",
    permanentAddress: "",
    city: "",
    pinCode: "",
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
      setValue("academicId", studentDetails?.academicId ?? "");
      setValue("presentAddress", studentDetails?.presentAddress ?? "");
      setValue("permanentAddress", studentDetails?.permanentAddress ?? "");
      setValue("city", studentDetails?.city ?? "");
      setValue("pinCode", studentDetails?.pinCode ?? "");
      setValue("country", studentDetails?.country ?? "");
      setValue("state", studentDetails?.state ?? "");
      setValue("phoneNumber", studentDetails?.phoneNumber ?? "");
      setValue("mobileNumber", studentDetails?.mobileNumber ?? "");
      setValue("email", studentDetails?.email ?? "");
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "contact" }));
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
        const api = new UpdateStudentContact(studentId);
        api.input(
          "contact",
          studentId,
          data?.presentAddress,
          isPresentAddress ? data?.presentAddress : data?.permanentAddress,
          data?.city,
          data?.pinCode,
          data?.country,
          data?.state,
          data?.phoneNumber,
          data?.mobileNumber,
          data?.email,
          isPresentAddress
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("contact Information updated successfully");
          handleChangeTab(2);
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
        const api = new CreateStudentContact();
        api.input(
          "contact",
          studentId,
          data?.presentAddress,
          isPresentAddress ? data?.presentAddress : data?.permanentAddress,
          data?.city,
          data?.pinCode,
          data?.country,
          data?.state,
          data?.phoneNumber,
          data?.mobileNumber,
          data?.email,
          isPresentAddress
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Contact Information created successfully");
          handleChangeTab(2);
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
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="city"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="city"
                    variant="outlined"
                    type="text"
                    label="City *"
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

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="country"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="country"
                    variant="outlined"
                    type="text"
                    label="Country *"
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
                name="pinCode"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="pinCode"
                    variant="outlined"
                    type="text"
                    label="Pin Code *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Pin code is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="mobileNumber"
                control={control}
                rules={{
                  required: true,
                }}
                defaultValue=""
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
                      specialLabel="Mobile Number *"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Mobile number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="phoneNumber"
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
                        name: "phoneNumber",
                        required: false,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Alternative Number"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Alternative Number is required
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

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="presentAddress"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="presentAddress"
                    variant="outlined"
                    type="text"
                    label="Present address *"
                    multiline
                    rows={3}
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Present address is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            {!isPresentAddress && (
              <Grid xs={6} sm={4} md={4} item>
                <Controller
                  name="permanentAddress"
                  control={control}
                  rules={{ required: false }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="permanentAddress"
                      variant="outlined"
                      type="text"
                      label="Permanent address"
                      multiline
                      rows={3}
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      error={!!error}
                      helperText={
                        error ? "Permanent address is required" : null
                      }
                      size="small"
                    />
                  )}
                />
              </Grid>
            )}
            <Grid xs={6} sm={4} md={4} item>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isPresentAddress}
                    value={isPresentAddress}
                    onChange={(e) =>
                      setPresentAddressOverride({
                        source: studentDetails,
                        value: e.target.checked,
                      })
                    }
                    color="primary"
                    className="custom-checkbox text-[10px]"
                  />
                }
                label={
                  <span className="text-black text-[12px] ">
                    Is <span className="font-bold">permanent address</span> same
                    as <span className="font-bold">present address</span>
                  </span>
                }
              />
            </Grid>
          </Grid>
          <Grid container className="!mt-6">
            <Grid container className="flex w-full justify-between">
              <Button
                onClick={() => handleChangeTab(0)}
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
