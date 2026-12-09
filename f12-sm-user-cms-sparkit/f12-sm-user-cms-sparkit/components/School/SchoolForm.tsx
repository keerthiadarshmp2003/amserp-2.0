import React, { useEffect, useState } from "react";
import {
  Button,
  Grid,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useForm, Controller } from "react-hook-form";
import UpdateSchool from "../../network/api/authenticated/school/UpdateSchool";
import CreateSchool from "../../network/api/authenticated/school/CreateSchool";
import GetUser from "../../network/api/authenticated/school/GetUser";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import GetDesgination from "../../network/api/authenticated/school/GetDesgination";
import axios from "axios";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { SchoolFormProps, SchoolViewProps } from "@/interface/school/school";
import { useSelector } from "react-redux";
import RemoteLoading from "../../components/RemoteService/RemoteLoading";
import RemoteButton from "../../components/RemoteService/RemoteButton";
import { Close, Edit, Link, Save, Upload } from "@mui/icons-material";
import "react-toastify/dist/ReactToastify.css";
import RemoteThumbanailShimmer from "../../components/RemoteService/RemoteThumbanailShimmer";
import RemoteImageUpload from "../../components/RemoteService/RemoteImageUpload";
import RemoteModal from "../../components/RemoteService/RemoteModal";
import ModuleModal from "./ModuleModal";

export default function SchoolForm(props: SchoolFormProps) {
  const schoolId = props?.schoolId ?? "";
  const startDate =
    props.data && props.data.regDate
      ? new Date(props.data.regDate)
      : new Date();
  const status = useSelector((state: any) => state.schoolStoreView.status);
  const [phone, setPhone] = useState("");
  const modules = props?.data?.module ?? [];
  const [number, setNumber] = useState("");
  const [isClick, setIsClick] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [selectedModule, setSelectedModule] = useState<any>([]);
  const [referenceId, setReferenceId] = useState("");
  const [modalLinkState, setModalModuleState] = useState<any>({
    isOpen: false,
    title: "",
  });

  const openLinkModule = () => {
    setModalModuleState({
      title: "Module Details",
      isOpen: true,
    });
  };

  const handleModuleClose = () => {
    setModalModuleState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const session = props?.session;
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      id: props.data ? props.data.id : "",
      description: props.data ? props.data.description : "",
      name: props.data ? props.data.name : "",
      regNo: props.data ? props.data.regNo : "",
      regDate: props.data ? props.data.regDate : "",
      phoneNumber: props?.data?.orgMemberData
        ? props?.data?.orgMemberData.phoneNumber
        : "",
      designation: props?.data?.orgMemberData
        ? props?.data?.orgMemberData.designation
        : "",
      firstName: props?.data?.orgMemberData
        ? props?.data?.orgMemberData.name
        : "",
      facebook: props.data ? props.data.facebook : "",
      instagram: props.data ? props.data.instagram : "",
      website: props.data ? props.data.website : "",
      address1: props.data ? props.data.address1 : "",
      street: props.data ? props.data.street : "",
      country: props.data ? props.data.country : "",
      state: props.data ? props.data.state : "",
      city: props.data ? props.data.city : "",
      pin: props.data ? props.data.pin : "",
      shortCode: props.data ? props.data.shortCode : "",
    },
  });

  useEffect(() => {
    if (props?.data) {
      setValue("id", props.data.id ?? "");
      setValue("description", props.data.description ?? "");
      setValue("name", props.data.name ?? "");
      setValue("regNo", props.data.regNo ?? "");
      setValue("regDate", props.data.regDate ?? "");
      setValue("phoneNumber", props.data.orgMemberData?.phoneNumber ?? "");
      setValue("designation", props.data.orgMemberData?.designation ?? "");
      setValue("firstName", props.data.firstName ?? "");
      setValue("facebook", props.data.facebook ?? "");
      setValue("instagram", props.data.instagram ?? "");
      setValue("website", props.data.website ?? "");
      setValue("address1", props.data.address1 ?? "");
      setValue("street", props.data.street ?? "");
      setValue("country", props.data.country ?? "");
      setValue("state", props.data.state ?? "");
      setValue("city", props.data.city ?? "");
      setValue("pin", props.data.pin ?? "");
      setValue("shortCode", props.data.shortCode ?? "");
    }
  }, [props?.data, setValue]);

  const handleChange = async (value: any, data: any, _event: any) => {
    var dialCode = "+" + data.dialCode + "-";
    var number = value.slice(data.dialCode.length);
    var phoneNumber = dialCode + number;
    setValue("phoneNumber", phoneNumber ?? "");
    setPhone(phoneNumber);
    setNumber(number);
    try {
      const user = new GetUser();
      user.input(phoneNumber);
      let res = await user.fetch(session);
      if (res.success) {
        if (res.data.name) {
          setValue("firstName", res.data.name ?? "");
        }
      }
    } catch (error) {}
  };

  // save school
  const saveSchool = async (data: any, imageFile: File | null) => {
    setIsClick(true);
    try {
      let res = null;
      if (schoolId) {
        let modifyRoute = new UpdateSchool(schoolId);
        modifyRoute.input(
          schoolId,
          data.name,
          data.description,
          data.firstName,
          data.regNo,
          startDate,
          phone,
          data.designation,
          data.facebook,
          data.instagram,
          data.website,
          data.address1,
          data.street,
          data.country,
          data.state,
          data.city,
          data.pin,
          data.shortCode.toLowerCase(),
          modules
        );

        res = await modifyRoute.fetch(session);
        if (res.success) {
          if (imageFile) await onImageChange(imageFile, res.data.id);
          setIsClick(false);
          props.handleClose();
          props.handleLoadView(schoolId);
          props.handleLoadlist();
          setReferenceId(res.data.i);
          toast.success("School updated successfully");
        } else {
          setIsClick(false);
          toast.error(res.meta.message);
        }
      } else {
        let createRoute = new CreateSchool();
        createRoute.input(
          data.name,
          data.description,
          data.firstName,
          data.regNo,
          startDate,
          phone,
          data.designation,
          data.facebook,
          data.instagram,
          data.website,
          data.address1,
          data.street,
          data.country,
          data.state,
          data.city,
          data.pin,
          data.shortCode.toLowerCase(),
          modules
        );
        res = await createRoute.fetch(session);

        if (res.success) {
          setIsClick(false);
          if (imageFile) await onImageChange(imageFile, res.data.id);
          props.handleClose();
          props.handleLoadlist();
          setReferenceId(res.data.i);
          toast.success("School created successfully");
        } else {
          setIsClick(false);
          toast.error(res.meta.message);
        }
      }
    } catch (e) {
      setIsClick(false);
      toast.error("Something went wrong!");
    }
  };

  const onImageChange = async (imageFile: File, schoolId: string) => {
    const data = new FormData();

    const allowedFormats = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/svg+xml",
    ];
    const isValidFormat = allowedFormats.includes(imageFile.type);

    if (isValidFormat) {
      data.append("file", imageFile);

      try {
        const response = await axios({
          method: "post",
          url: `${process.env.APIURL}/file/upload?imageType=ORGANIZATION_IMAGE&referenceId=${schoolId}&createThumbnail=true&makePublic=true`,
          data,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: session?.accessToken || "",
          },
        });
        if (!response.data.success) {
          toast.error("Image is not uploaded, please upload again!");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
        toast.error("Error uploading image");
      }
    } else {
      toast.error(
        "Invalid image format. Please upload a JPEG, PNG, GIF, or SVG image.",
        {
          position: "bottom-center",
        }
      );
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    setImageName(file ? file.name : "");
  };

  const onSubmit = handleSubmit(async (data) => {
    await saveSchool(data, imageFile);
  });

  return (
    <div className="p-[30px]">
      {(schoolId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={3}>
            <Grid item sm={4} md={4}>
              <Controller
                name="name"
                control={control}
                rules={{ required: true }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="name"
                    variant="outlined"
                    label="Name*"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Name is required" : null}
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="regNo"
                control={control}
                rules={{ required: false }}
                render={({
                  field: { onChange, value },
                  // fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="regNo"
                    variant="outlined"
                    label="Registration Number"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="shortCode"
                control={control}
                rules={{ required: true }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="shortCode"
                    variant="outlined"
                    label="Short Code*"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Short code is required" : null}
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="facebook"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="facebook"
                    variant="outlined"
                    label="Facebook"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid item sm={4} md={4} style={{ marginBottom: "8px" }}>
              <Controller
                name="instagram"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="instagram"
                    variant="outlined"
                    label="Instagram"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="website"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="website"
                    variant="outlined"
                    label="Website"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid item sm={4} md={4}>
              <Controller
                name="country"
                control={control}
                rules={{ required: true }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="country"
                    variant="outlined"
                    label="Country*"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Country is required" : null}
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="state"
                control={control}
                rules={{ required: true }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="state"
                    variant="outlined"
                    label="State*"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "State is required" : null}
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="city"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="city"
                    variant="outlined"
                    label="City"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="pin"
                control={control}
                rules={{ required: true }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <TextField
                    fullWidth
                    name="pin"
                    variant="outlined"
                    label="Pin*"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                    error={!!error}
                    helperText={error ? "Pin is required" : null}
                  />
                )}
              />
            </Grid>
            <Grid item sm={4} md={4}>
              <Controller
                name="address1"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="address1"
                    variant="outlined"
                    label="Address"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid item sm={4} md={4}>
              <Controller
                name="street"
                control={control}
                rules={{ required: false }}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="street"
                    variant="outlined"
                    label="Street"
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={12}>
              <Controller
                name="description"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <TextField
                    fullWidth
                    name="description"
                    variant="outlined"
                    label="Description"
                    multiline
                    rows={3}
                    value={value}
                    onChange={onChange}
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
            {!schoolId && (
              <Grid item xs={12} sm={2} md={2} className="!-mt-[15px]">
                <p className="tw-view-text-title">Image</p>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={""}
                  width={"100px"}
                  height={"100px"}
                  handleApi={() => console.log("Image Uploaded")}
                  type={"STUDY_MATERIAL_DOC"}
                  thumbnail={false}
                  rightPosition={"10%"}
                  referenceId={referenceId}
                  isCreate={true}
                />
              </Grid>
            )}
            <Grid item xs={12} sm={2} md={2} className="!-mt-[15px] relative">
              <p className="tw-view-text-title">Link Module</p>
              {selectedModule?.length > 0 && (
                <Tooltip
                  arrow
                  title={
                    selectedModule.map((file: any) => file.text).join(", ") ||
                    "No module selected"
                  }
                >
                  <p
                    className={` cursor-pointer absolute z-10 rounded-full text-white bg-[#44b5a1] m-0 w-[20px] h-[20px] flex justify-center items-center p-[10px] text-center right-[15px] top-[35px] `}
                  >
                    {selectedModule && selectedModule?.length}
                  </p>
                </Tooltip>
              )}
              <Button
                sx={{ textTransform: "none", width: "100px" }}
                onClick={openLinkModule}
                className={`!text-[12px] !bg-black !mt-1 hover:!bg-blue-700 !text-white !py-[4px] !px-[10px] !rounded-lg`}
              >
                Link <Link className="ml-1 !w-[20px] !h-[20px]" />
              </Button>
            </Grid>
          </Grid>

          <>
            <Grid container className="mt-10">
              <Grid item sm={12}>
                <h3>User Details</h3>
              </Grid>
            </Grid>
            <Grid container spacing={3}>
              <Grid item sm={4}>
                <Controller
                  name="phoneNumber"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value } }) => (
                    <PhoneInput
                      disabled={schoolId ? true : false}
                      containerClass={
                        errors["phoneNumber"] && !number
                          ? "phone_container_class"
                          : "phone_container_clas"
                      }
                      inputClass={"phone_form"}
                      country={"in"}
                      value={value}
                      specialLabel={"Phone Number*"}
                      inputProps={{
                        required: true,
                        readOnly: !!schoolId,
                      }}
                      onChange={handleChange}
                      isValid={(value) => {
                        if (value.match(/12345/)) {
                          return "Invalid value: " + value;
                        } else if (value.match(/1234/)) {
                          return false;
                        } else {
                          return true;
                        }
                      }}
                    />
                  )}
                />
                {errors["phoneNumber"] && !number && (
                  <p className="text-red-600 ml-3 text-[12px] mt-[5px]">
                    Phone Number is required
                  </p>
                )}
              </Grid>
              <Grid item sm={4}>
                <Controller
                  name="firstName"
                  control={control}
                  rules={{ required: true }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <TextField
                      fullWidth
                      name="firstName"
                      disabled={schoolId ? true : false}
                      variant="outlined"
                      label="First Name*"
                      value={value}
                      InputLabelProps={{ shrink: value?.length > 0 }}
                      onChange={onChange}
                      className="common-input"
                      size="small"
                      error={!value && error ? true : false}
                      helperText={
                        !value && error ? "FirstName is required" : null
                      }
                    />
                  )}
                />
              </Grid>
              <Grid item sm={4}>
                <Controller
                  name="designation"
                  control={control}
                  rules={{ required: true }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <TextField
                      fullWidth
                      select
                      name="designation"
                      value={value ? value : ""}
                      onChange={onChange}
                      disabled={schoolId ? true : false}
                      label="Designation*"
                      className="common-input"
                      size="small"
                      variant={"outlined"}
                      defaultValue={value}
                      error={!!error}
                      helperText={error ? "Designation is required" : null}
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Designation</em>
                      </MenuItem>
                      <MenuItem value="ADMIN">Administrator</MenuItem>
                      <MenuItem value="OFFICE_STAFF">Office Staff</MenuItem>
                      <MenuItem value="TEACHER">Teacher</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>
          </>
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              <RemoteButton
                title="Cancel"
                onClick={props?.handleClose}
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
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}
      <RemoteModal
        open={modalLinkState.isOpen}
        handleClose={handleModuleClose}
        modalTitle={`Link Students`}
        width={"sm"}
        modalBody={
          <ModuleModal
            selectedModules={selectedModule}
            setSelectedModules={setSelectedModule}
            linkedModuleList={[]}
            handleClose={handleModuleClose}
          />
        }
      />
    </div>
  );
}
