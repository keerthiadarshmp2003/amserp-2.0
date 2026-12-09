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
import CreateStudentParent from "@/network/api/authenticated/student/Create/CreateStudentParents";
import UpdateStudentParent from "@/network/api/authenticated/student/Update/UpdateStudentParent";
import { fetchStudentView } from "@/redux/slice/student/studentViewSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useRouter } from "next/router";
import Loading from "@/components/Utilities/Loading";
import formatPhoneNumber from "@/components/Utilities/FormatPhoneNumber";
import PhoneInput from "react-phone-input-2";

export default function StudentparentForm({
  studentId,
  session,
  handleChangeTab,
}: StudentFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPresentAddress, setPresentAddress] = useState(false);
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
    fatherName: "",
    fatherMobileNumber: "",
    fatherJob: "",
    motherName: "",
    motherMobileNumber: "",
    motherJob: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (studentDetails) {
      setValue("fatherName", studentDetails?.parentsFatherName ?? "");
      setValue(
        "fatherMobileNumber",
        studentDetails?.parentsFatherMobileNumber ?? ""
      );
      setValue("fatherJob", studentDetails?.parentsFatherOccupation ?? "");
      setValue("motherName", studentDetails?.parentsMotherName ?? "");
      setValue(
        "motherMobileNumber",
        studentDetails?.parentsMotherMobileNumber ?? ""
      );
      setValue("motherJob", studentDetails?.parentsMotherOccupation ?? "");
    }
  }, [studentDetails, setValue]);

  const getFormData = () => {
    dispatch(fetchStudentView({ session, id: studentId, type: "parents" }));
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
        const api = new UpdateStudentParent(studentId);
        api.input(
          "parents",
          studentId,
          data?.fatherName,
          data?.fatherMobileNumber,
          data?.fatherJob,
          data?.motherName,
          data?.motherMobileNumber,
          data?.motherJob
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("parent Information updated successfully");
          handleChangeTab(4);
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
        const api = new CreateStudentParent();
        api.input(
          "parents",
          studentId,
          data?.fatherName,
          data?.fatherMobileNumber,
          data?.fatherJob,
          data?.motherName,
          data?.motherMobileNumber,
          data?.motherJob
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Parent Information created successfully");
          handleChangeTab(4);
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
                <p>Father&apos;s Details</p>
              </li>
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="fatherName"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="fatherName"
                    variant="outlined"
                    type="text"
                    label="Father's name"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Father's name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="fatherMobileNumber"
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
                        name: "fatherMobileNumber",
                        required: true,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Father's Mobile number"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Father&apos;s Mobile number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="fatherJob"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="fatherJob"
                    variant="outlined"
                    type="text"
                    label="Father's job"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Father's job is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={12} md={12} item>
              <li>
                <p>Mother&apos;s Details</p>
              </li>
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="motherName"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="motherName"
                    variant="outlined"
                    type="text"
                    label="Mother's name"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Mother's name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="motherMobileNumber"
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
                        name: "motherMobileNumber",
                        required: true,
                        className: "common-input mobile-special-input",
                      }}
                      specialLabel="Mother's Mobile number"
                    />
                    {error && (
                      <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                        Mother&apos;s Mobile number is required
                      </span>
                    )}
                  </>
                )}
              />
            </Grid>

            <Grid xs={6} sm={3} md={3} item>
              <Controller
                name="motherJob"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="motherJob"
                    variant="outlined"
                    type="text"
                    label="Mother's job"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Mother's job is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container className="!mt-6">
            <Grid container className="flex w-full justify-between">
              <Button
                onClick={() => handleChangeTab(2)}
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
