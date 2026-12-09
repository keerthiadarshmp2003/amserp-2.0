import { HomeWorkFormProps } from "@/interface/homeWork/homeWork";
import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import UpdateHomeWork from "@/network/api/authenticated/homeWork/UpdateHomeWork";
import { toast } from "react-toastify";
import CreateHomeWork from "@/network/api/authenticated/homeWork/CreateHomeWork";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import { fetchSubjectList } from "@/redux/slice/subject/subjectListSlice";
import StudentModal from "./StudentModal";
import RemoteModal from "@/components/RemoteService/RemoteModal";

export default function HomeWorkForm({
  homeWorkId,
  session,
  orgId,
  classId,
  divisionId,
  handleClose,
  handleLoadApi,
}: HomeWorkFormProps) {
  const dispatch = useDispatch<any>();
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [isCompleted, setIsCompleted] = useState(true);
  const [audienceType, setAudienceType] = useState("CLASS");
  const [next, setNext] = useState(false);
  const [referenceId, setReferenceId] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState<any>([]);
  const [fileCount, setFileCount] = useState(0);
  const [fileValidation, setFileValidation] = useState(true);
  const [modalLinkState, setModalLinkState] = useState<any>({
    isOpen: false,
    title: "",
  });

  const subject = useSelector((state: any) => state.subjectStoreList.data);
  const homeWorkDetails = useSelector(
    (state: any) => state.homeWorkStoreView.data
  );
  const status = useSelector((state: any) => state.homeWorkStoreView.status);
  const initialFormValues = {
    title: "",
    description: "",
    subject: "",
    dueDate: "",
    status: true,
    isCompleted: true,
    audienceType: "CLASS",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const handleFileCountChange = (updater: any) => {
    setFileCount((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (next > 0) setFileValidation(true);
      return next;
    });
  };

  const getSubjectList = () => {
    dispatch(fetchSubjectList({ session, orgId }));
  };

  useEffect(() => {
    if (homeWorkDetails) {
      setValue("title", homeWorkDetails.title ?? "");
      setValue("description", homeWorkDetails.title ?? "");
      setValue("dueDate", homeWorkDetails.dueDate ?? "");
      setValue("audienceType", homeWorkDetails.audienceType ?? "CLASS");
      setValue("status", homeWorkDetails?.status ?? true);
      setValue("isCompleted", homeWorkDetails?.isCompleted ?? true);
      setValue("subject", homeWorkDetails?.subjectId ?? "");
    }
  }, [homeWorkDetails, setValue]);

  useEffect(() => {
    getSubjectList();
  }, []);

  const openLinkStudent = () => {
    setModalLinkState({
      title: "Student Details",
      isOpen: true,
    });
  };

  const handleLinkStudentClose = () => {
    setModalLinkState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const handleFormApi = async (data: any) => {
    const selectedStudentId = selectedStudents
      .map((selectedStudentId: any) => selectedStudentId.id)
      .join(",");
    setIsClick(true);
    if (homeWorkId) {
      try {
        const api = new UpdateHomeWork(homeWorkId);
        api.input(
          orgId,
          data?.title,
          data?.description,
          data?.dueDate,
          data?.audienceType,
          data?.status,
          data?.isCompleted,
          classId,
          divisionId,
          data?.subject,
          selectedStudentId
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Home work updated successfully");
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
        const api = new CreateHomeWork();
        api.input(
          orgId,
          data?.title,
          data?.description,
          data?.dueDate,
          data?.audienceType,
          data?.status,
          data?.isCompleted,
          classId,
          divisionId,
          data?.subject,
          selectedStudentId
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Home work created successfully");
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
    if (next || audienceType === "CLASS") {
      handleFormApi(data);
    } else {
      setNext(true);
    }
  });

  return (
    <div className="p-[30px]">
      {(homeWorkId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          {!next ? (
            <Grid container spacing={4}>
              <Grid xs={12} sm={6} md={6} item>
                <Controller
                  name="title"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="title"
                      variant="outlined"
                      type="text"
                      label="Title *"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      error={!!error}
                      helperText={error ? "Title is required" : null}
                      size="small"
                    />
                  )}
                />
              </Grid>
              <Grid xs={12} sm={6} md={6} item>
                <Controller
                  name="subject"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="subject"
                      variant="outlined"
                      select
                      label="Subject *"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      size="small"
                      error={!!error}
                      helperText={error ? "Subject is required" : null}
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Subject</em>
                      </MenuItem>
                      {subject?.map((row: any, index: number) => (
                        <MenuItem key={index} value={row?.id}>
                          {row?.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid xs={12} sm={6} md={6} item>
                <Controller
                  name="dueDate"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="dueDate"
                      variant="outlined"
                      type="date"
                      label="Due Date *"
                      value={field.value}
                      onChange={field.onChange}
                      InputLabelProps={{
                        shrink: true,
                      }}
                      fullWidth
                      className="common-input"
                      error={!!error}
                      helperText={error ? "Due Date is required" : null}
                      size="small"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6} className="!pt-[20px]">
                <p className="tw-view-text-title">Audience Type</p>
                <Controller
                  name="audienceType"
                  control={control}
                  defaultValue="class"
                  render={({ field }) => (
                    <RadioGroup
                      row
                      aria-label="audience-type"
                      name="audienceType"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        setAudienceType(e.target.value);
                      }}
                    >
                      <FormControlLabel
                        value="CLASS"
                        control={<Radio color="primary" />}
                        label="Class"
                        className="custom-radio-label"
                      />
                      <FormControlLabel
                        value="STUDENT"
                        control={<Radio color="primary" />}
                        label="Student"
                        className="custom-radio-label"
                      />
                      {/* {field.value === "STUDENT" && (
                      <div className="relative">
                        {selectedStudents?.length > 0 && (
                          <p
                            className={`cursor-pointer absolute z-10 rounded-full text-white bg-[#000] m-0 w-[12px] h-[12px] text-[12px] flex justify-center items-center p-[10px] text-center -top-[10px] -right-[-5px] `}
                          >
                            {selectedStudents && selectedStudents?.length}
                          </p>
                        )}
                        <Tooltip
                          arrow
                          title="Link Students"
                          onClick={openLinkStudent}
                        >
                          <div className="pt-[5px] mr-2 items-center flex justify-center cursor-pointer">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke-width="1.5"
                              stroke="#28bca2"
                              className="size-6"
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
                              />
                            </svg>
                          </div>
                        </Tooltip>
                      </div>
                    )} */}
                    </RadioGroup>
                  )}
                />
              </Grid>
              <Grid xs={12} sm={12} md={12} item>
                <Controller
                  name="description"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="description"
                      variant="outlined"
                      type="text"
                      label="Description *"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      multiline
                      rows={3}
                      size="small"
                      error={!!error}
                      helperText={error ? "Description is required" : null}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6} className="!-mt-[15px]">
                <p className="tw-view-text-title">Attachments</p>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={""}
                  width={"100px"}
                  height={"100px"}
                  handleApi={() => console.log("Image Uploaded")}
                  type={"HOMEWORK_DOC"}
                  thumbnail={false}
                  referenceId={referenceId}
                  isCreate={true}
                  isMultiple={true}
                  rightPosition={"57%"}
                  fileCount={handleFileCountChange}
                  isAllType={true}
                />
                {!fileValidation && (
                  <p
                    className={`text-[12px]  pl-[8px] pt-[5px] text-[#d32f2f] text-bold`}
                  >
                    File is required
                  </p>
                )}
              </Grid>
              {/* <Grid item md={5} sm={5} className="-mt-3">
              <p className="-mt-3 text-[#717171] text-[12px]">Is Completed</p>
              <FormControlLabel
                control={
                  <Controller
                    name="isCompleted"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Checkbox
                        color="primary"
                        name="isCompleted"
                        className="common-input custom-checkbox"
                        checked={value}
                        size="small"
                        onChange={(e: any) => {
                          onChange(e);
                          setIsCompleted(!isCompleted);
                        }}
                      />
                    )}
                  />
                }
                label={<p>{isCompleted ? "Completed" : "Not Completed"}</p>}
              />
            </Grid> */}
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
            </Grid>
          ) : (
            <StudentModal
              selectedStudents={selectedStudents}
              setSelectedStudents={setSelectedStudents}
              classId={classId}
              orgId={orgId}
              linkedStudentList={[]}
              divisionId={divisionId}
              handleClose={handleLinkStudentClose}
              session={session}
            />
          )}
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              {!next ? (
                <>
                  <RemoteButton
                    title="Cancel"
                    onClick={handleClose}
                    className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
                    isForm={true}
                  />
                  <RemoteButton
                    isForm={true}
                    title={audienceType === "CLASS" ? "Save" : "Next"}
                    submit={true}
                  />
                </>
              ) : (
                <>
                  <RemoteButton
                    title="Back"
                    onClick={() => setNext(false)}
                    className=" !mr-3"
                    isForm={true}
                  />
                  <RemoteButton
                    disabled={
                      selectedStudents && selectedStudents?.length > 0
                        ? isClick
                        : true
                    }
                    submit={true}
                    isForm={true}
                    title="Save"
                    className={
                      selectedStudents && selectedStudents?.length > 0
                        ? ""
                        : " !bg-[#a4a4a4]"
                    }
                  />
                </>
              )}
            </Grid>
          </Grid>
        </form>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={200} />
      )}
      <RemoteModal
        open={modalLinkState.isOpen}
        handleClose={handleLinkStudentClose}
        modalTitle={`Link Students`}
        width={"sm"}
        modalBody={
          <StudentModal
            selectedStudents={selectedStudents}
            setSelectedStudents={setSelectedStudents}
            classId={classId}
            orgId={orgId}
            linkedStudentList={[]}
            divisionId={divisionId}
            handleClose={handleLinkStudentClose}
            session={session}
          />
        }
      />
    </div>
  );
}
