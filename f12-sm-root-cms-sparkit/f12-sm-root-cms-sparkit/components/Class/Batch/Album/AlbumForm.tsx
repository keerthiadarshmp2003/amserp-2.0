import { AlbumFormProps } from "@/interface/album/album";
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
import UpdateAlbum from "@/network/api/authenticated/album/UpdateAlbum";
import { toast } from "react-toastify";
import CreateAlbum from "@/network/api/authenticated/album/CreateAlbum";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";

export default function AlbumForm({
  albumId,
  session,
  orgId,
  classId,
  divisionId,
  handleClose,
  handleLoadApi,
}: AlbumFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [referenceId, setReferenceId] = useState(null);
  const [fileCount, setFileCount] = useState(0);
  const [fileValidation, setFileValidation] = useState(true);
  const albumDetails = useSelector((state: any) => state.albumStoreView.data);
  const status = useSelector((state: any) => state.albumStoreView.status);
  const initialFormValues = {
    title: "",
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

  useEffect(() => {
    if (albumDetails) {
      setValue("title", albumDetails.title ?? "");
      setValue("status", albumDetails?.status ?? true);
    }
  }, [albumDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (albumId) {
      try {
        const api = new UpdateAlbum(albumId);
        api.input(orgId, data?.title, data?.status, classId, divisionId);
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Album updated successfully");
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
        const api = new CreateAlbum();
        api.input(orgId, data?.title, data?.status, classId, divisionId);
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          setReferenceId(res.data.i);
          toast.success("Album created successfully");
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
      {(albumId ? status !== "loading" : true) ? (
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
            <Grid item xs={12} sm={6} md={6} className="!-mt-[15px]">
              <p className="tw-view-text-title">Images</p>
              <RemoteImageUpload
                toast={toast}
                session={session}
                url={process.env.APIURL}
                imageUrl={""}
                width={"100px"}
                height={"100px"}
                handleApi={() => console.log("Image Uploaded")}
                type={"ALBUM_DOC"}
                thumbnail={false}
                referenceId={referenceId}
                isCreate={true}
                isMultiple={true}
                fileCount={handleFileCountChange}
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
                isForm={true}
                title="Save"
                onClick={() => {
                  if (fileCount === 0) {
                    setFileValidation(false);
                  } else {
                    setFileValidation(true);
                  }
                }}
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
