import { StudyMaterialFormProps } from "@/interface/studyMaterial/studyMaterial";
import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import UpdateStudyMaterial from "@/network/api/authenticated/studyMaterials/UpdateStudyMaterial";
import { toast } from "react-toastify";
import CreateStudyMaterial from "@/network/api/authenticated/studyMaterials/CreateStudyMaterial";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import { fetchSubjectList } from "@/redux/slice/subject/subjectListSlice";

export default function StudyMaterialForm({
  studyMaterialId,
  session,
  orgId,
  classId,
  divisionId,
  handleClose,
  handleLoadApi,
}: StudyMaterialFormProps) {
  const dispatch = useDispatch<any>();
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [referenceId, setReferenceId] = useState(null);
  const [fileCount, setFileCount] = useState(0);
  const [fileValidation, setFileValidation] = useState(true);
  const subject = useSelector((state: any) => state.subjectStoreList.data);
  const studyMaterialDetails = useSelector(
    (state: any) => state.studyMaterialStoreView.data
  );
  const status = useSelector(
    (state: any) => state.studyMaterialStoreView.status
  );
  const initialFormValues = {
    title: "",
    description: "",
    subject: "",
    status: "",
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
    if (studyMaterialDetails) {
      setValue("title", studyMaterialDetails.title ?? "");
      setValue("description", studyMaterialDetails.title ?? "");
      setValue("status", studyMaterialDetails?.status ?? true);
      setValue("subject", studyMaterialDetails?.subjectId ?? "");
    }
  }, [studyMaterialDetails, setValue]);

  useEffect(() => {
    getSubjectList();
  }, []);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (studyMaterialId) {
      try {
        const api = new UpdateStudyMaterial(studyMaterialId);
        api.input(
          orgId,
          data?.title,
          data?.status,
          classId,
          divisionId,
          data?.subject,
          data?.description
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Study Material updated successfully");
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
        const api = new CreateStudyMaterial();
        api.input(
          orgId,
          data?.title,
          data?.status,
          classId,
          divisionId,
          data?.subject,
          data?.description
        );
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Study Material created successfully");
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
    if (fileCount === 0) {
      setFileValidation(false);
    } else {
      handleFormApi(data);
    }
  });

  return (
    <div className="p-[30px]">
      {(studyMaterialId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={4}>
            <Grid xs={12} sm={12} md={12} item>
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
            <Grid xs={12} sm={12} md={12} item>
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

            <Grid xs={12} sm={12} md={12} item>
              <Controller
                name="description"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="description"
                    variant="outlined"
                    type="text"
                    label="Description"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    multiline
                    rows={3}
                    size="small"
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
                type={"STUDY_MATERIAL_DOC"}
                thumbnail={false}
                referenceId={referenceId}
                isCreate={true}
                isMultiple={true}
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
                onClick={() => {
                  if (fileCount === 0) {
                    setFileValidation(false);
                  } else {
                    setFileValidation(true);
                  }
                }}
                isForm={true}
                title="Save"
              />
            </Grid>
          </Grid>
        </form>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={200} />
      )}
    </div>
  );
}
