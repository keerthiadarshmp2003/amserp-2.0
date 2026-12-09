import { AllocationFormProps } from "@/interface/allocation/allocation";
import {
  Autocomplete,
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
import UpdateAllocation from "@/network/api/authenticated/allocation/UpdateAllocation";
import { toast } from "react-toastify";
import CreateAllocation from "@/network/api/authenticated/allocation/CreateAllocation";
import { useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { useDispatch } from "react-redux";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { fetchAllocationFeeForList } from "@/redux/slice/allocation/allocationFeeForListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { EscalatorWarning } from "@mui/icons-material";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import StudentModal from "./StudentModal";
import { DeleteModal } from "@/interface/modal";

export default function AllocationForm({
  allocationId,
  session,
  orgId,
  handleClose,
  handleLoadApi,
}: AllocationFormProps) {
  const dispatch = useDispatch<any>();
  const [isClick, setIsClick] = useState(false);
  const [isStatus, setIsStatus] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<any>([]);
  const allocationDetails = useSelector(
    (state: any) => state.allocationStoreView.data
  );
  const status = useSelector((state: any) => state.allocationStoreView.status);
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const feefor = useSelector(
    (state: any) => state.allocationFeeForStoreList.data
  );
  const classes = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const division = useSelector((state: any) => state.batchStoreList.data);
  const initialFormValues = {
    name: "",
    code: "",
    endDate: "",
    status: "",
  };
  const [modalLinkState, setModalLinkState] = useState<any>({
    isOpen: false,
    title: "",
  });
  const [warningModalState, setWarningModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const { control, handleSubmit, setValue, watch } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const categoryId = watch("categoryId");
  const feeforId = watch("feeforId");
  const classId = watch("classId");
  const divisionId = watch("divisionId");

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

  const warningAllocation = (data: any) => {
    setWarningModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure you want to proceed? This action cannot be edited or undone after it is saved.",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => handleFormApi(data),
    });
  };

  useEffect(() => {
    if (allocationDetails) {
      setValue("name", allocationDetails.name ?? "");
      setValue("code", allocationDetails.code ?? "");
      setValue("status", allocationDetails?.status ?? true);
      setIsStatus(allocationDetails?.status ?? true);
    }
  }, [allocationDetails, setValue]);

  const handleFormApi = async (data: any) => {
    const selectedStudentId = selectedStudents
      .map((selectedStudentId: any) => selectedStudentId.id)
      .join(",");
    const selectedDivisionId =
      feeforId === "2"
        ? data?.divisionId.map((divisionId: any) => divisionId.id).join(",")
        : data?.divisionId;

    setIsClick(true);
    if (allocationId) {
      try {
        const api = new UpdateAllocation(allocationId);
        api.input(
          orgId,
          data?.categoryId,
          data?.subcategoryId,
          data?.feeforId,
          data?.classId,
          selectedDivisionId,
          selectedStudentId
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Allocation updated successfully");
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
        const api = new CreateAllocation();
        api.input(
          orgId,
          data?.categoryId,
          data?.subcategoryId,
          data?.feeforId,
          data?.classId,
          selectedDivisionId,
          selectedStudentId
        );

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          handleLoadApi();
          handleClose();
          toast.success("Allocation created successfully");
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
    warningAllocation(data);
  });

  const getFeeForList = () => {
    dispatch(fetchAllocationFeeForList({ session, orgId }));
  };

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({
        session,
        orgId,
        academicId: session?.academicId,
        isWithout: true,
      })
    );
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getSubCategoryList = () => {
    dispatch(fetchSubCategoryList({ session, orgId, categoryId }));
  };

  useEffect(() => {
    getCategoryList();
    getFeeForList();
    getClassList();
  }, []);

  useEffect(() => {
    if (categoryId) {
      getSubCategoryList();
    }
  }, [categoryId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  return (
    <div className="p-[30px]">
      {(allocationId ? status !== "loading" : true) ? (
        <form className="p-[10px]" onSubmit={onSubmit}>
          <Grid container spacing={4}>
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
            <Grid xs={12} sm={6} md={6} item>
              <Controller
                name="subcategoryId"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="subcategoryId"
                    variant="outlined"
                    select
                    label="Subcatergory*"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Subcatergory is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Subcatergory</em>
                    </MenuItem>
                    {subcategory?.map((row: any, index: number) => (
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
                name="feeforId"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="feeforId"
                    variant="outlined"
                    select
                    label="Fee For*"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Fee For is required" : null}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Fee For</em>
                    </MenuItem>
                    {feefor?.[0]?.row &&
                      Object.keys(feefor[0].row).map((key: string) => (
                        <MenuItem key={key} value={key}>
                          {feefor[0].row[key]}
                        </MenuItem>
                      ))}
                  </TextField>
                )}
              />
            </Grid>
            {(feeforId === "2" || feeforId === "3") && (
              <>
                <Grid xs={12} sm={6} md={6} item>
                  <Controller
                    name="classId"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        name="classId"
                        variant="outlined"
                        select
                        label="Class *"
                        value={field.value}
                        onChange={(e: any) => {
                          field.onChange(e);
                          setSelectedStudents([]);
                        }}
                        fullWidth
                        className="common-input"
                        error={!!error}
                        helperText={error ? "Class is required" : null}
                        size="small"
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Class</em>
                        </MenuItem>
                        {classes?.map((row: any, index: number) => (
                          <MenuItem key={index} value={row.id}>
                            {row.className}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>
                {feeforId === "2" ? (
                  <Grid xs={12} sm={6} md={6} item>
                    <Controller
                      name="divisionId"
                      control={control}
                      rules={{ required: true }}
                      render={({ field, fieldState: { error } }) => (
                        <Autocomplete
                          multiple
                          onChange={(event, newValue) =>
                            field.onChange(newValue)
                          }
                          size="small"
                          options={division || []}
                          disabled={!classId}
                          getOptionLabel={(option) => option.name || ""}
                          isOptionEqualToValue={(option, value) =>
                            option.id === value.id
                          }
                          value={field.value || []}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              name="divisionId"
                              variant="outlined"
                              label="Division"
                              fullWidth
                              className="common-input !min-w-60"
                              size="small"
                              error={!!error}
                              helperText={error ? "Division is required" : ""}
                            />
                          )}
                        />
                      )}
                    />
                  </Grid>
                ) : (
                  <>
                    <Grid xs={12} sm={6} md={6} item>
                      <Controller
                        name="divisionId"
                        control={control}
                        rules={{ required: true }}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            name="divisionId"
                            variant="outlined"
                            select
                            label="Division *"
                            value={field.value}
                            onChange={(e: any) => {
                              field.onChange(e);
                              setSelectedStudents([]);
                            }}
                            disabled={!classId}
                            fullWidth
                            className="common-input"
                            error={!!error}
                            helperText={error ? "Division is required" : null}
                            size="small"
                          >
                            <MenuItem value="">
                              <em className="text-gray-400">Select Division</em>
                            </MenuItem>
                            {division?.map((row: any, index: number) => (
                              <MenuItem key={index} value={row.id}>
                                {row.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                    <Grid xs={12} sm={6} md={6} item>
                      <Button
                        sx={{
                          textTransform: "none",
                        }}
                        className={`${
                          divisionId
                            ? "!bg-[#039c7f]"
                            : "!bg-gray-400 !cursor-not-allowed"
                        } !text-white`}
                        onClick={() => {
                          divisionId && openLinkStudent();
                        }}
                      >
                        <EscalatorWarning className="!text-white mr-2" /> Select
                        Students -
                        <p className="text-white ml-2 text-[16px]">
                          {selectedStudents && selectedStudents?.length > 0
                            ? selectedStudents?.length
                            : 0}
                        </p>
                      </Button>
                    </Grid>
                  </>
                )}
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
