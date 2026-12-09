import { FeewaiverFormProps } from "@/interface/feewaiver/feewaiver";
import { Autocomplete, Grid, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import RemoteButton from "../../RemoteService/RemoteButton";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { useDispatch } from "react-redux";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { motion } from "framer-motion";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { fetchSocialList } from "@/redux/slice/other/socialListSlice";
import UpdateFeeWaiver from "@/network/api/authenticated/feewaiver/UpdateFeeWaiver";
import CreateFeeWaiver from "@/network/api/authenticated/feewaiver/CreateFeeWaiver";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

function isNumber(number: string) {
  const regex = /^\d*\.?\d*$/;
  if (number === "") return true;
  return regex.test(number);
}

export default function FeeWaiverForm({
  feewaiverId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: FeewaiverFormProps) {
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch<any>();
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const feewaiver = useSelector((state: any) => state.socialStoreList.data);
  const initialFormValues = {
    name: "",
    code: "",
    endDate: "",
    status: "",
    subcategory: [],
  };
  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const feeCategoryId = watch("feeCategoryId");
  const subcategoryId = watch("subcategoryId");
  const excemptionDeductionId = watch("excemptionDeductionId");
  const categoryGenderId = watch("categoryGenderId");
  const typeId = watch("type");
  const genderId = watch("genderId");

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getSubCategoryList = () => {
    dispatch(
      fetchSubCategoryList({ session, orgId, categoryId: feeCategoryId })
    );
  };

  useEffect(() => {
    getCategoryList();
  }, []);

  useEffect(() => {
    if (feeCategoryId) {
      getSubCategoryList();
    }
  }, [feeCategoryId]);

  useEffect(() => {
    getSocialList();
  }, []);

  const getSocialList = () => {
    dispatch(
      fetchSocialList({
        session,
        orgId,
        type: "feewaiver",
        limit: 0,
      })
    );
  };

  const handleSubcategoryChange = (
    _event: React.SyntheticEvent,
    value: any
  ) => {
    setSelectedSubcategory(value);
  };

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    const subfeecategoryIds =
      data?.subcategoryId &&
      data?.subcategoryId?.map((row: any) => row?.id)?.join(",");
    if (feewaiverId) {
      try {
        const api = new UpdateFeeWaiver(feewaiverId);
        api.input(
          orgId,
          data?.feeCategoryId,
          subfeecategoryIds,
          data?.excemptionDeductionId,
          data?.categoryGenderId,
          data?.categoryId,
          data?.genderId,
          data?.type,
          data?.damountId
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Feewaiver updated successfully");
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
        const api = new CreateFeeWaiver();
        api.input(
          orgId,
          data?.feeCategoryId,
          subfeecategoryIds,
          data?.excemptionDeductionId,
          data?.categoryGenderId,
          data?.categoryId,
          data?.genderId,
          data?.type,
          data?.damountId
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Feewaiver created successfully");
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

  return (
    <div className="p-[30px]">
      <form className="p-[10px]" onSubmit={onSubmit}>
        <Grid container spacing={4}>
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="feeCategoryId"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="feeCategoryId"
                  variant="outlined"
                  select
                  label="Catergory *"
                  value={field.value}
                  onChange={(e) => {
                    field.onChange(e);
                    setSelectedSubcategory([]);
                  }}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Fee Catergory is required" : null}
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Fee Catergory</em>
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
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="subcategoryId"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <Autocomplete
                  {...field}
                  multiple
                  open={open}
                  fullWidth
                  onOpen={() => setOpen(true)}
                  onClose={() => setOpen(false)}
                  onChange={(event, value) => {
                    field.onChange(value);
                    handleSubcategoryChange(event, value);
                  }}
                  size="small"
                  disabled={!feeCategoryId}
                  options={subcategory || []}
                  getOptionLabel={(option) => option.name || ""}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  value={selectedSubcategory || null}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      variant="outlined"
                      label="Fee Subcategory *"
                      fullWidth
                      className="common-input"
                      size="small"
                      error={!!error}
                      helperText={error ? "Fee Subcategory is required" : null}
                    />
                  )}
                />
              )}
            />
          </Grid>
          {/* <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="groupId"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="group"
                  variant="outlined"
                  label="Group"
                  value={field.value}
                  onChange={(e: any) => field.onChange(e)}
                  fullWidth
                  className="common-input"
                  size="small"
                />
              )}
            />
          </Grid> */}
          <Grid xs={12} sm={6} md={6} item>
            <Controller
              name="excemptionDeductionId"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="excemptionDeductionId"
                  variant="outlined"
                  select
                  label="Exemption or Deduction *"
                  value={field.value}
                  disabled={!subcategoryId}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={
                    error ? "Exemption or Deduction is required" : null
                  }
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Option</em>
                  </MenuItem>
                  <MenuItem value="None">None</MenuItem>
                  <MenuItem value="Exemption">Exemption</MenuItem>
                  <MenuItem value="Deduction">Deduction</MenuItem>
                </TextField>
              )}
            />
          </Grid>
          {excemptionDeductionId &&
            excemptionDeductionId !== "" &&
            excemptionDeductionId !== "None" && (
              <Grid xs={12} sm={6} md={6} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.1 }}
                >
                  <Controller
                    name="categoryGenderId"
                    control={control}
                    rules={{ required: false }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="categoryGenderId"
                        variant="outlined"
                        select
                        label="Category or Gender"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={
                          error ? "Category or Gender is required" : null
                        }
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Option</em>
                        </MenuItem>
                        <MenuItem value="Category">Category</MenuItem>
                        <MenuItem value="Gender">Gender</MenuItem>
                      </TextField>
                    )}
                  />
                </motion.div>
              </Grid>
            )}
          {categoryGenderId === "Gender" ? (
            <Grid xs={12} sm={6} md={6} item>
              <motion.div
                variants={formAnimationVariants}
                initial="hidden"
                animate="visible"
                transition={{ ...transition, delay: 0.1 }}
              >
                <Controller
                  name="genderId"
                  control={control}
                  rules={{ required: false }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="genderId"
                      variant="outlined"
                      select
                      label="Gender"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      error={!!error}
                      helperText={
                        error ? "Category or Gender is required" : null
                      }
                      size="small"
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Gender</em>
                      </MenuItem>
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                    </TextField>
                  )}
                />
              </motion.div>
            </Grid>
          ) : categoryGenderId === "Category" ? (
            <Grid xs={12} sm={6} md={6} item>
              <motion.div
                variants={formAnimationVariants}
                initial="hidden"
                animate="visible"
                transition={{ ...transition, delay: 0.1 }}
              >
                {" "}
                <Controller
                  name="categoryId"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="categoryId"
                      variant="outlined"
                      select
                      label="Feewaiver Catergory Name*"
                      value={field.value}
                      onChange={field.onChange}
                      fullWidth
                      className="common-input"
                      error={!!error}
                      helperText={
                        error ? "Feewaiver Catergory Name is required" : null
                      }
                      size="small"
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">
                          Select Feewaiver Catergory Name
                        </em>
                      </MenuItem>
                      {feewaiver?.map((row: any, index: number) => (
                        <MenuItem key={index} value={row.id}>
                          {row.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </motion.div>
            </Grid>
          ) : null}

          {excemptionDeductionId === "Deduction" && categoryGenderId && (
            <>
              <Grid xs={12} sm={6} md={6} item>
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.1 }}
                >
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
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Type is required" : null}
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Type</em>
                        </MenuItem>
                        <MenuItem value="Amount">Amount</MenuItem>
                        <MenuItem value="Percentage">Percentage</MenuItem>
                      </TextField>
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
                    name="damountId"
                    control={control}
                    rules={{ required: false }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="damountId"
                        variant="outlined"
                        label={
                          typeId === "Percentage"
                            ? "Deduction Percentage"
                            : "Deduction Amount"
                        }
                        value={field.value}
                        onChange={(e) => {
                          if (isNumber(e.target.value)) {
                            field.onChange(e);
                          }
                        }}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={
                          error
                            ? "Deduction Amount Percentage is required"
                            : null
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
