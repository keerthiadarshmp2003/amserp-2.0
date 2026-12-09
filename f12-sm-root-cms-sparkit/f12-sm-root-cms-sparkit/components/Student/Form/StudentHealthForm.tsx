import { StudentFormProps } from "@/interface/student/student";
import { Button, Grid, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import Loading from "@/components/Utilities/Loading";
import UpdateStudentHealth from "@/network/api/authenticated/student/Update/UpdateStudentHealth";
import CreateStudentHealth from "@/network/api/authenticated/student/Create/CreateStudentHealth";
import PhoneInput from "react-phone-input-2";
import formatPhoneNumber from "@/components/Utilities/FormatPhoneNumber";

export default function StudentHealthForm({
  studentId,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch<any>();
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);
  const initialFormValues = {
    complexion: "",
    weight: "",
    height: "",
    markOfIdentity: "",
    clinicalHistory: "",
    allergicHistory: "",
    contactName: "",
    contactNumber: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("complexion", studentDetails?.heathDetailsComplexion ?? "");
      setValue("weight", studentDetails?.healthWeight ?? "");
      setValue("height", studentDetails?.healthHeight ?? "");
      setValue("markOfIdentity", studentDetails?.heathMarkOfIdentity ?? "");
      setValue("clinicalHistory", studentDetails?.healthClinicHistory ?? "");
      setValue("allergicHistory", studentDetails?.healthAllergicHistory ?? "");
      setValue("contactName", studentDetails?.healthEmergencyNumber ?? "");
      setValue("contactNumber", studentDetails?.healthEmergencyContact ?? "");
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "health" }));
  };

  useEffect(() => {
    if (studentDetails) {
      getFormData();
    }
  }, []);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    setIsLoading(true);
    if (studentDetails) {
      try {
        const api = new UpdateStudentHealth(studentId);
        api.input(
          "health",
          studentId,
          data?.complexion,
          data?.weight,
          data?.height,
          data?.markOfIdentity,
          data?.clinicalHistory,
          data?.allergicHistory,
          data?.contactName,
          data?.contactNumber
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Health Information updated successfully");
          handleChangeTab(5);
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
        const api = new CreateStudentHealth();
        api.input(
          "health",
          studentId,
          data?.complexion,
          data?.weight,
          data?.height,
          data?.markOfIdentity,
          data?.clinicalHistory,
          data?.allergicHistory,
          data?.contactName,
          data?.contactNumber
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Health Information created successfully");
          handleChangeTab(5);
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
            <Grid xs={12} sm={12} md={12} item>
              <li>
                <p>Health Details</p>
              </li>
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="complexion"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="complexion"
                    variant="outlined"
                    type="text"
                    label="Complexion"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={error ? "Complexion is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="weight"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="weight"
                    variant="outlined"
                    type="number"
                    label="Weight (Kg)"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Weight (Kg) is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="height"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="height"
                    variant="outlined"
                    type="number"
                    label="Height (cm)"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Height (cm) is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="markOfIdentity"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="markOfIdentity"
                    variant="outlined"
                    type="text"
                    label="Mark Of Identity"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    multiline
                    rows={4}
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="clinicalHistory"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="clinicalHistory"
                    variant="outlined"
                    type="text"
                    label="Clinical history"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    multiline
                    rows={4}
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="allergicHistory"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="allergicHistory"
                    variant="outlined"
                    type="text"
                    label="Allergic history"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                    multiline
                    rows={4}
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={12} md={12} item>
              <li>
                <p>Emergency Details</p>
              </li>
            </Grid>
            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="contactName"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="contactName"
                    variant="outlined"
                    type="text"
                    label="Contact name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Contact name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={4} md={4} item>
              <Controller
                name="contactNumber"
                control={control}
                rules={{ required: true }}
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
                        name: "contactNumber",
                        required: true,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Contact Number *"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Contact Number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>
          </Grid>
          <Grid container className="!mt-6">
            <Grid container className="flex w-full justify-between">
              <Button
                onClick={() => handleChangeTab(3)}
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
