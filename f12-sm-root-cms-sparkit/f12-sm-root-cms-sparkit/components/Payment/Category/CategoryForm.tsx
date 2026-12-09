import { CategoryFormProps } from "@/interface/category/category";
import { Grid, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import UpdateCategory from "@/network/api/authenticated/category/UpdateCategory";
import { toast } from "react-toastify";
import CreateCategory from "@/network/api/authenticated/category/CreateCategory";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import { useDispatch } from "react-redux";
import { useRouter } from "next/router";

export default function CategoryForm({
  categoryId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: CategoryFormProps) {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const [isClick, setIsClick] = useState(false);
  const categoryDetails = useSelector(
    (state: any) => state.categoryStoreView.data
  );
  const status = useSelector((state: any) => state.categoryStoreView.status);
  const initialFormValues = {
    name: "",
    receiptNumberPrefix: "",
    group: "",
    description: "",
  };
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  useEffect(() => {
    if (categoryDetails) {
      setValue("name", categoryDetails.name ?? "");
      setValue(
        "receiptNumberPrefix",
        categoryDetails.receiptNumberPrefix ?? ""
      );
      setValue("description", categoryDetails.description ?? "");
      setValue("group", categoryDetails.group ?? "");
    }
  }, [categoryDetails, setValue]);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (categoryId) {
      try {
        const api = new UpdateCategory(categoryId);
        api.input(
          orgId,
          data?.name,
          data?.receiptNumberPrefix,
          data?.description,
          data?.group
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Category updated successfully");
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
        const api = new CreateCategory();
        api.input(
          orgId,
          data?.name,
          data?.receiptNumberPrefix,
          data?.description,
          data?.group
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          router.push(`/fee/category/${res?.data?.i}/`);
          toast.success("Category created successfully");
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
    handleFormApi(data);
  });

  useEffect(() => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  }, []);

  return (
    <div className="p-[30px]">
      {(categoryId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={4}>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="name"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="name"
                    variant="outlined"
                    type="text"
                    label="Fee Category Name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Fee category name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="receiptNumberPrefix"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="receiptNumberPrefix"
                    variant="outlined"
                    label="Receipt Number Prefix *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={
                      error ? "Receipt number prefix is required" : null
                    }
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="group"
                control={control}
                rules={{ required: false }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="group"
                    variant="outlined"
                    label="Group"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    // error={!!error}
                    // helperText={
                    //   error ? "Receipt number prefix is required" : null
                    // }
                    size="small"
                  />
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
                    multiline
                    rows={3}
                    name="description"
                    variant="outlined"
                    label="Description"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    size="small"
                  />
                )}
              />
            </Grid>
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
