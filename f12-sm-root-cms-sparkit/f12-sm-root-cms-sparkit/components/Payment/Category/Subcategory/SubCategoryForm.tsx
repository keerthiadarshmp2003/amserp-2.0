import { SubCategoryFormProps } from "@/interface/subcategory/subcategory";
import {
  Grid,
  MenuItem,
  TextField,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import RemoteButton from "../../../RemoteService/RemoteButton";
import UpdateSubCategory from "@/network/api/authenticated/subcategory/UpdateSubCategory";
import { toast } from "react-toastify";
import CreateSubCategory from "@/network/api/authenticated/subcategory/CreateSubCategory";
import { useSelector, useDispatch } from "react-redux";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import moment from "moment";
import { motion } from "framer-motion";
import { DeleteModal } from "@/interface/modal";
import RemoteModal from "@/components/RemoteService/RemoteModal";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

const intervals = [
  { label: "Annual", value: "Annual" },
  { label: "Bi-Annual", value: "Bi-Annual" },
  { label: "Tri-Annual", value: "Tri-Annual" },
  { label: "Quarterly", value: "Quarterly" },
  { label: "Monthly", value: "Monthly" },
];

function getFieldsForInterval(interval: string, defaultDate: string) {
  const startDate = new Date(defaultDate);
  const fields = [];

  const addMonths = (date: Date, months: number) => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
  };

  const getEndOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  };

  const formatDate = (date: Date) => {
    return moment(date).format("YYYY-MM-DD");
  };

  const getDueDate = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 15);
  };

  if (interval === "Annual") {
    for (let i = 0; i < 1; i++) {
      const start = addMonths(startDate, i * 12);
      fields.push({
        sd: formatDate(start),
        dd: formatDate(getDueDate(start)),
        ed: formatDate(getEndOfMonth(start)),
      });
    }
  } else if (interval === "Bi-Annual") {
    for (let i = 0; i < 2; i++) {
      const start = addMonths(startDate, i * 6);
      fields.push({
        sd: formatDate(start),
        dd: formatDate(getDueDate(start)),
        ed: formatDate(getEndOfMonth(start)),
      });
    }
  } else if (interval === "Tri-Annual") {
    for (let i = 0; i < 3; i++) {
      const start = addMonths(startDate, i * 4);
      fields.push({
        sd: formatDate(start),
        dd: formatDate(getDueDate(start)),
        ed: formatDate(getEndOfMonth(start)),
      });
    }
  } else if (interval === "Quarterly") {
    for (let i = 0; i < 4; i++) {
      const start = addMonths(startDate, i * 3);
      fields.push({
        sd: formatDate(start),
        dd: formatDate(getDueDate(start)),
        ed: formatDate(getEndOfMonth(start)),
      });
    }
  } else if (interval === "Monthly") {
    for (let i = 0; i < 12; i++) {
      const start = addMonths(startDate, i);
      fields.push({
        sd: formatDate(start),
        dd: formatDate(getDueDate(start)),
        ed: formatDate(getEndOfMonth(start)),
      });
    }
  } else if (interval === "1-Time") {
    fields.push({
      sd: formatDate(startDate),
      dd: formatDate(getDueDate(startDate)),
      ed: formatDate(getEndOfMonth(startDate)),
    });
  }

  return fields;
}

export default function SubCategoryForm({
  subcategoryId,
  categoryId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: SubCategoryFormProps) {
  const dispatch = useDispatch<any>();
  const today = new Date();
  const todayDate = today.getDate();
  const [isClick, setIsClick] = useState(false);
  const subcategoryDetails = useSelector(
    (state: any) => state.subcategoryStoreView.data
  );
  const status = useSelector((state: any) => state.subcategoryStoreView.status);
  const [warningModalState, setWarningModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const initialFormValues = {
    name: "",
    amount: "",
    description: "",
    feeType: "Annual",
    fields: [{ sd: "", dd: "", ed: "" }],
  };

  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const { fields, replace }: any = useFieldArray({
    control,
    name: "fields",
  });

  const selectedInterval = watch("feeType");
  const sd = watch("fields[0].sd");

  const warningAllocation = (data: any) => {
    setWarningModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure you want to proceed? Please note that once added, the date and fee type will remain fixed and cannot be changed.",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => handleFormApi(data),
    });
  };

  useEffect(() => {
    if (subcategoryDetails) {
      setValue("name", subcategoryDetails.name ?? "");
      setValue("amount", subcategoryDetails.amount ?? "");
      setValue("description", subcategoryDetails.description ?? "");
      setValue("feeType", subcategoryDetails.feeType ?? "Annual");
      setValue("fields", subcategoryDetails.dates ?? []);
    }
  }, [subcategoryDetails, setValue]);

  useEffect(() => {
    const generatedFields = getFieldsForInterval(
      selectedInterval,
      session?.academicData
    );
    replace(generatedFields);
  }, [selectedInterval, replace]);

  useEffect(() => {
    const generatedFields = getFieldsForInterval(
      "Annual",
      session?.academicData
    );
    replace(generatedFields);
  }, []);

  const handleFormApi = async (data: any) => {
    setIsClick(true);
    if (subcategoryId) {
      try {
        const api = new UpdateSubCategory(subcategoryId);
        api.input(
          orgId,
          data?.name,
          data?.amount,
          data?.feeType,
          categoryId,
          data?.fields
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Subcategory updated successfully");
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
        const api = new CreateSubCategory();
        api.input(
          orgId,
          data?.name,
          data?.amount,
          data?.feeType,
          categoryId,
          data?.fields
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Subcategory created successfully");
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
    if (subcategoryId) {
      handleFormApi(data);
    } else {
      warningAllocation(data);
    }
  });

  useEffect(() => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  }, []);

  return (
    <div className={`p-[30px] ${!subcategoryId && "min-h-[80vh]"}`}>
      {(subcategoryId ? status !== "loading" : true) ? (
        <form
          className={`p-[10px] ${
            !subcategoryId && "min-h-[70vh]"
          } flex flex-col justify-between`}
          onSubmit={onSubmit}
        >
          <Grid container spacing={4}>
            <Grid
              xs={12}
              sm={subcategoryId ? 12 : 4}
              md={subcategoryId ? 12 : 4}
              item
            >
              <Controller
                name="name"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="name"
                    variant="outlined"
                    type="text"
                    label="Name *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Name is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid
              xs={12}
              sm={subcategoryId ? 12 : 4}
              md={subcategoryId ? 12 : 4}
              item
            >
              <Controller
                name="amount"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="amount"
                    variant="outlined"
                    type="number"
                    label="Amount *"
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

            {!subcategoryId && (
              <Grid xs={12} sm={4} md={4} item>
                <Controller
                  name="feeType"
                  control={control}
                  rules={{ required: true }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      name="feeType"
                      variant="outlined"
                      select
                      label="Fee Type *"
                      value={field.value ?? "Annual"}
                      onChange={field.onChange}
                      defaultValue={"Annual"}
                      fullWidth
                      className="common-input"
                      size="small"
                      error={!!error}
                      helperText={error ? "Fee Type is required" : null}
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Fee Type</em>
                      </MenuItem>
                      {intervals.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            )}
            {!subcategoryId && (
              <Grid
                xs={12}
                sm={12}
                md={12}
                item
                style={{
                  marginLeft: "32px",
                  padding: "30px",
                  paddingBottom: "0px",
                  marginTop: "20px",
                  borderRadius: "5px",
                }}
                className="border-[1px] bg-[#e6e6e615]"
              >
                {fields &&
                  fields?.length > 0 &&
                  fields.map((item: any, index: number) => (
                    <motion.div
                      key={item.id}
                      variants={formAnimationVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ ...transition, delay: index * 0.2 }}
                    >
                      <Grid
                        container
                        spacing={2}
                        key={item.id}
                        className="mb-8 "
                      >
                        <Grid xs={12} sm={4} md={4} item>
                          <Controller
                            name={`fields[${index}].sd`}
                            control={control}
                            rules={{ required: false }}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                label={`Start Date ${index + 1}`}
                                type="date"
                                className="common-input"
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                value={field.value}
                                defaultValue={item.value}
                                onChange={field.onChange}
                                fullWidth
                                // inputProps={{
                                //   min:
                                //     index === 0
                                //       ? undefined
                                //       : fields[index - 1].ed,
                                //   max:
                                //     index === fields.length - 1
                                //       ? undefined
                                //       : fields[index + 1].sd,
                                // }}
                              />
                            )}
                          />
                        </Grid>
                        <Grid xs={12} sm={4} md={4} item>
                          <Controller
                            name={`fields[${index}].dd`}
                            control={control}
                            rules={{ required: false }}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                label={`Due Date ${index + 1}`}
                                type="date"
                                className="common-input"
                                size="small"
                                value={field.value}
                                onChange={field.onChange}
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                // inputProps={{
                                //   min: fields[index].sd,
                                //   max: fields[index].ed || fields[index].sd,
                                // }}
                              />
                            )}
                          />
                        </Grid>
                        <Grid xs={12} sm={4} md={4} item>
                          <Controller
                            name={`fields[${index}].ed`}
                            control={control}
                            rules={{ required: false }}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                label={`End Date ${index + 1}`}
                                type="date"
                                className="common-input"
                                size="small"
                                defaultValue={item.ed}
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                {...field}
                                // inputProps={{
                                //   min: fields[index].dd || fields[index].sd,
                                // }}
                              />
                            )}
                          />
                        </Grid>
                      </Grid>
                    </motion.div>
                  ))}
              </Grid>
            )}
          </Grid>

          <Grid container spacing={3} className="!mt-6 ">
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
        <RemoteThumbanailShimmer height={250} />
      )}

      <RemoteModal
        open={warningModalState.isOpenDelete}
        modalTitle={warningModalState.titleDelete}
        modalBody={warningModalState.body}
        width={"xs"}
        okText={warningModalState.btnTxt}
        closeText={warningModalState.cancelTxt}
        handleClose={() =>
          setWarningModalState({ ...warningModalState, isOpenDelete: false })
        }
        handleOK={() => warningModalState.handleSubmit()}
      />
    </div>
  );
}
