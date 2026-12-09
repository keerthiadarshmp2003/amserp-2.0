import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchSubCategoryWiseFeeAllocationReport } from "@/redux/slice/feeReport/feeAllocationReport";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { Print, TravelExplore } from "@mui/icons-material";
import {
  Autocomplete,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SubCategoryWiseFeeAllocationReport from "./SubCategoryReport";
import DivisionWiseFeeAllocationReport from "./DivisionWiseReport";
import StudentWiseFeeAllocationReport from "./StudentWiseReport";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function FeeAllocationReport({
  orgId,
  session,
  academicId,
}: {
  orgId: string;
  session: string;
  academicId: string;
}) {
  const dispatch = useDispatch<any>();

  const [reportForValue, setReportForValue] = useState("");
  const [showSubCategoryField, setShowSubCategoryField] = useState(false);
  const [showSubBatchField, setShowBatchField] = useState(false);
  const [showStudentField, setShowStudentField] = useState(false);

  const [classId, setClassId] = useState("");
  const [subcategoryId, setSubCategoryId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [studentId, setStudentId] = useState<any>([]);

  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );

  const subCategoryReportStatus = useSelector(
    (state: any) => state.subCategoryWiseFeeAllocationReportStoreList.status
  );

  const reportFor = ["Sub Category Wise", "Division Wise", "Student"];

  const getReportType = (value: string) => {
    if (value === "Sub Category Wise") {
      return 1;
    } else if (value === "Division Wise") {
      return 2;
    } else if (value === "Student") {
      return 3;
    }
    return 1;
  };

  const handleFieldVisibility = (value: string) => {
    if (value === "Sub Category Wise") {
      setShowSubCategoryField(true);
      setShowBatchField(false);
      setShowStudentField(false);
    } else if (value === "Division Wise") {
      setShowSubCategoryField(false);
      setShowBatchField(true);
      setShowStudentField(false);
    } else if (value === "Student") {
      setShowSubCategoryField(false);
      setShowBatchField(false);
      setShowStudentField(true);
    } else {
      setShowSubCategoryField(false);
      setShowBatchField(false);
      setShowStudentField(false);
    }
  };

  const getClassList = () => {
    dispatch(fetchClassList({ session, orgId, academicId }));
  };

  const getSubCategoryList = () => {
    dispatch(fetchSubCategoryList({ session, orgId, categoryId: "" }));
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

  const getAllocationReport = () => {
    const arg = {
      session,
      type: getReportType(reportForValue),
      classId,
      divisionId,
      studentId: studentId.id,
      subFeeCategory: subcategoryId,
    };
    dispatch(fetchSubCategoryWiseFeeAllocationReport(arg));
  };

  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId,
        divisionId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  useEffect(() => {
    getClassList();
  }, [academicId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    getStudentList();
  }, [search]);

  useEffect(() => {
    getSubCategoryList();
  }, []);

  return (
    <>
      <div className="p-5  bg-white">
        <div className="flex justify-normal items-center">
          <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
            <div className="flex ">
              <div className=" ">
                <div className="h-full  flex items-center">
                  <TextField
                    name="Report For"
                    variant="outlined"
                    select
                    label="Report For"
                    value={reportForValue ?? ""}
                    onChange={(e: any) => {
                      setReportForValue(e.target.value);
                      handleFieldVisibility(e.target.value);
                    }}
                    fullWidth
                    style={{ width: "220px", marginRight: "5px" }}
                    className="common-promotion-input !mx-1 "
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Please Select</em>
                    </MenuItem>
                    {reportFor?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row}>
                        {row}
                      </MenuItem>
                    ))}
                  </TextField>

                  {showSubCategoryField && (
                    <motion.div
                      variants={formAnimationVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ ...transition, delay: 0.3 }}
                    >
                      <TextField
                        name="subcategoryId"
                        variant="outlined"
                        label="Sub Category"
                        select
                        style={{ width: "220px", marginRight: "5px" }}
                        value={subcategoryId ?? ""}
                        onChange={(e: any) => setSubCategoryId(e.target.value)}
                        fullWidth
                        className="common-promotion-input"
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
                    </motion.div>
                  )}
                  {showSubBatchField && (
                    <>
                      <motion.div
                        variants={formAnimationVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ ...transition, delay: 0.3 }}
                      >
                        <TextField
                          name="class"
                          variant="outlined"
                          select
                          label="Class"
                          style={{ width: "220px", marginRight: "5px" }}
                          value={classId ?? ""}
                          onChange={(e: any) => setClassId(e.target.value)}
                          fullWidth
                          className="common-promotion-input"
                          size="small"
                        >
                          <MenuItem value="">
                            <em className="text-gray-400">Select Class</em>
                          </MenuItem>
                          {classes?.map((row: any, index: number) => (
                            <MenuItem key={index} value={row?.id}>
                              {row?.className}
                            </MenuItem>
                          ))}
                        </TextField>
                      </motion.div>

                      <motion.div
                        variants={formAnimationVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ ...transition, delay: 0.3 }}
                      >
                        <TextField
                          name="division"
                          variant="outlined"
                          select
                          label="Division"
                          value={divisionId ?? ""}
                          disabled={!classId}
                          style={{ width: "220px", marginRight: "5px" }}
                          onChange={(e: any) => setDivisionId(e.target.value)}
                          fullWidth
                          className="common-promotion-input"
                          size="small"
                        >
                          <MenuItem value="">
                            <em className="text-gray-400">Select Division</em>
                          </MenuItem>
                          {batch?.map((row: any, index: number) => (
                            <MenuItem key={index} value={row?.id}>
                              {row?.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      </motion.div>
                    </>
                  )}
                  {showStudentField && (
                    <motion.div
                      variants={formAnimationVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ ...transition, delay: 0.3 }}
                    >
                      <Autocomplete
                        fullWidth
                        className="mr-2"
                        style={{ width: "220px", marginRight: "5px" }}
                        options={students || []}
                        getOptionLabel={(option) => option.name || ""}
                        onChange={(_event, newValue) => {
                          setStudentId(newValue);
                        }}
                        value={studentId || null}
                        onInputChange={(_event, value) => {
                          dispatch(searchforlist(value));
                        }}
                        filterOptions={(options, { inputValue }) =>
                          options.filter((option) =>
                            option.name
                              .toLowerCase()
                              .includes(inputValue.toLowerCase())
                          )
                        }
                        renderOption={(props, option) => (
                          <li {...props}>
                            <div>
                              <strong>{option.name}</strong>
                              <br />
                              <span>Adm. No: {option.admission}</span>
                            </div>
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            name="student"
                            variant="outlined"
                            label="Student"
                            fullWidth
                            className="common-promotion-input"
                            size="small"
                          />
                        )}
                      />
                    </motion.div>
                  )}
                </div>
              </div>

              <Grid xs={12} sm={3} md={3} item>
                <Button
                  sx={{
                    textTransform: "none",
                  }}
                  disabled={!reportForValue}
                  onClick={() => getAllocationReport()}
                  color="primary"
                  className="!ml-[5px]  bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 !px-6  shadow-sm "
                >
                  {subCategoryReportStatus === "loading" ? (
                    <CircularProgress size={20} style={{ color: "white" }} />
                  ) : (
                    <>
                      {" "}
                      <TravelExplore className="!text-white transition-all duration-300 ease-in-out transform hover:scale-110 mr-2 " />
                      Find
                    </>
                  )}
                </Button>
              </Grid>
            </div>
          </div>
        </div>
      </div>

      {getReportType(reportForValue) === 1 ? (
        <SubCategoryWiseFeeAllocationReport />
      ) : getReportType(reportForValue) === 2 ? (
        <DivisionWiseFeeAllocationReport />
      ) : getReportType(reportForValue) === 3 ? (
        <StudentWiseFeeAllocationReport />
      ) : (
        <div></div>
      )}
    </>
  );
}
