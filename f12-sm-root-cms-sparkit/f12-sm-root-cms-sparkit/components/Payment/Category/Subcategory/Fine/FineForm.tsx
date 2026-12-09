import { FineFormProps } from "@/interface/fine/fine";
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../../../RemoteService/RemoteButton";
import { toast } from "react-toastify";
import CreateFine from "@/network/api/authenticated/fine/CreateFine";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../../../RemoteService/RemoteThumbanailShimmer";
import { motion } from "framer-motion";
import { useDispatch } from "react-redux";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function FeeWaiverForm({
  categoryId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: FineFormProps) {
  const dispatch = useDispatch<any>();
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory =
    useSelector((state: any) => state.subcategoryStoreList.data) || [];
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(false);
  const initialFormValues = {
    subcategory: [],
    type: "",
    amount: "",
    fineType: "",
    fineIncremental: "",
    day: "",
    increamentalAmount: "",
  };
  const { control, handleSubmit, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const categoryOgId = categoryId ? categoryId : watch("categoryId");
  const fineType = watch("fineType");
  const fineIncremental = watch("fineIncremental");
  const typeId = watch("type");

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    const mappedSubcategoryId =
      data?.subcategory &&
      data?.subcategory?.map((row: any) => row.id)?.join(",");
    try {
      const api = new CreateFine();
      api.input(
        categoryOgId,
        mappedSubcategoryId,
        data?.type,
        data?.amount,
        data?.fineType,
        data?.fineIncremental,
        data?.day,
        data?.increamentalAmount
      );

      const res = await api.fetch(session);
      if (res.success) {
        setIsClick(false);
        handleLoadApi();
        handleClose();
        toast.success("Fine created successfully");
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
  };

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getSubCategoryList = () => {
    dispatch(
      fetchSubCategoryList({ session, orgId, categoryId: categoryOgId })
    );
  };

  useEffect(() => {
    getCategoryList();
  }, []);

  useEffect(() => {
    if (categoryOgId) {
      getSubCategoryList();
    }
  }, [categoryOgId]);

  const onSubmit = handleSubmit((data: any) => {
    handleFormApi(data);
  });

  return (
    <div className="p-[30px]">
      <form className="p-[10px]" onSubmit={onSubmit}>
        <Grid container spacing={4}>
          {!categoryId && (
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="categoryId"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="categoryId"
                    variant="outlined"
                    select
                    label="Catergory*"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Catergory is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Catergory</em>
                    </MenuItem>
                    {category?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row.id}>
                        {row.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
          )}
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="subcategory"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <Autocomplete
                  {...field}
                  multiple
                  options={subcategory || []}
                  getOptionLabel={(option) => option.name || ""}
                  onChange={(event, value) => field.onChange(value)}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  disabled={!categoryOgId}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Subcategory *"
                      variant="outlined"
                      fullWidth
                      size="small"
                      className="common-input"
                      error={!!error}
                      helperText={error ? "Subcategory is required" : null}
                    />
                  )}
                />
              )}
            />
          </Grid>
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="type"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="type"
                  variant="outlined"
                  select
                  label="Type *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                  error={!!error}
                  helperText={error ? "Type is required" : null}
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Type</em>
                  </MenuItem>
                  <MenuItem value="Amount">Amount</MenuItem>
                  <MenuItem value="Percentage">Percentage</MenuItem>
                </TextField>
              )}
            />
          </Grid>
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="amount"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="amount"
                  variant="outlined"
                  label={typeId === "Percentage" ? "Percentage *" : "Amount *"}
                  type="number"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Amount is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="fineType"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="fineType"
                  variant="outlined"
                  select
                  label="Fine Type *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-promotion-input !mx-1 mr-2"
                  size="small"
                  error={!!error}
                  helperText={error ? "Fine type is required" : null}
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Fine Type</em>
                  </MenuItem>
                  <MenuItem value="Fixed">Fixed</MenuItem>
                  <MenuItem value="Incremental">Incremental</MenuItem>
                </TextField>
              )}
            />
          </Grid>

          {fineType === "Incremental" && (
            <Grid xs={12} sm={6} md={6} item>
              <motion.div
                variants={formAnimationVariants}
                initial="hidden"
                animate="visible"
                transition={{ ...transition, delay: 0.1 }}
              >
                <Controller
                  name="fineIncremental"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="fineIncremental"
                      variant="outlined"
                      select
                      label="Fine Incremental Type *"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-promotion-input !mx-1 mr-2"
                      size="small"
                      error={!!error}
                      helperText={error ? "Fine Incremental is required" : null}
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">
                          Select Fine Incremental
                        </em>
                      </MenuItem>
                      <MenuItem value="Monthly">Monthly</MenuItem>
                      <MenuItem value="Daily">Daily</MenuItem>
                    </TextField>
                  )}
                />
              </motion.div>
            </Grid>
          )}

          {fineIncremental === "Daily" && fineType === "Incremental" && (
            <>
              <Grid xs={12} sm={6} md={6} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.1 }}
                >
                  <Controller
                    name="day"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="day"
                        variant="outlined"
                        label="Day *"
                        type="number"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Day is required" : null}
                        size="small"
                      />
                    )}
                  />
                </motion.div>
              </Grid>
              <Grid xs={12} sm={6} md={6} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.1 }}
                >
                  <Controller
                    name="increamentalAmount"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="increamentalAmount"
                        variant="outlined"
                        label="Maximum Fine Amount *"
                        type="number"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={
                          error ? "Maximum Fine Amount is required" : null
                        }
                        size="small"
                      />
                    )}
                  />
                </motion.div>
              </Grid>
            </>
          )}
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
    </div>
  );
}
