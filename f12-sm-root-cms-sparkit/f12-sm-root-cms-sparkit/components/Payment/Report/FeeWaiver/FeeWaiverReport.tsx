import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { fetchFeewaiverList } from "@/redux/slice/feewaiver/feewaiverListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";
import { TravelExplore } from "@mui/icons-material";
import {
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import FeeWaiverSubCategoryList from "./FeeSubCategory";
import FeeWaiverExemptionAndDeductionList from "./ExemptionAndDeductionReport";
import FeeWaiverCategoryAndGenderList from "./CategoryAndGenderWiseReport";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

const subCategories = [
  "Fee Sub Category",
  "Exemption",
  "Deduction",
  "Category",
  "Gender",
];
const gender = ["Male", "Female"];

export default function FeeWaiverReport({
  session,
  orgId,
}: {
  session: any;
  orgId: string;
}) {
  const dispatch = useDispatch<any>();

  /// state
  const [subCategory, setSubCategory] = useState("");
  const [visibleFeeSubCategory, setVisibleFeeSubCategory] = useState(false);
  const [visibleCategory, setVisibleCategory] = useState(false);
  const [visibleGender, setVisibleGender] = useState(false);
  const [feeSubcategoryId, setFeeSubCategoryId] = useState("");
  const [feeCategoryId, setFeeCategoryId] = useState("");
  const [genderId, setGenderId] = useState("");

  /// redux
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const category = useSelector((state: any) => state.categoryStoreList.data);

  const getSubCategoryList = () => {
    dispatch(
      fetchSubCategoryList({ session, orgId, categoryId: "", type: "sub" })
    );
  };

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  useEffect(() => {
    getCategoryList();
  }, []);

  useEffect(() => {
    getSubCategoryList();
  }, []);

  const handleFieldVisibility = (value: string) => {
    if (value === "Fee Sub Category") {
      setVisibleFeeSubCategory(true);
      setVisibleCategory(false);
      setVisibleGender(false);
    } else if (value === "Category") {
      setVisibleFeeSubCategory(false);
      setVisibleCategory(true);
      setVisibleGender(false);
    } else if (value === "Gender") {
      setVisibleFeeSubCategory(false);
      setVisibleCategory(false);
      setVisibleGender(true);
    } else {
      setVisibleFeeSubCategory(false);
      setVisibleCategory(false);
      setVisibleGender(false);
    }
  };

  const subCategoryValue = () => {
    let value = subCategory;
    if (value === "Fee Sub Category") {
      return 1;
    } else if (value === "Exemption") {
      return 2;
    } else if (value === "Deduction") {
      return 3;
    } else if (value === "Category") {
      return 4;
    } else if (value === "Gender") {
      return 5;
    } else {
      return 0;
    }
  };

  const getReport = () => {
    dispatch(
      fetchFeewaiverList({
        session,
        orgId,
        type: subCategoryValue(),
        subFeeCategoryId:
          subCategoryValue() === 1 ? feeSubcategoryId : undefined,
        categoryId: subCategoryValue() === 4 ? feeCategoryId : undefined,
        gender: subCategoryValue() === 5 ? genderId : undefined,
      })
    );
  };

  return (
    <>
      <div className="p-5  bg-white">
        <div className="flex justify-normal items-center">
          <div className="border-[1px] p-4 overflow-hidden  border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  h-full w-full">
            <div className="flex">
              <div className="h-full flex">
                <TextField
                  name="select_category"
                  variant="outlined"
                  select
                  label="Select Category"
                  value={subCategory ?? ""}
                  onChange={(e: any) => {
                    setSubCategory(e.target.value);
                    handleFieldVisibility(e.target.value);
                  }}
                  fullWidth
                  style={{ width: "220px" }}
                  className="common-promotion-input !mx-1 "
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Please Select</em>
                  </MenuItem>
                  {subCategories?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row}>
                      {row}
                    </MenuItem>
                  ))}
                </TextField>

                {visibleFeeSubCategory && (
                  <motion.div
                    variants={formAnimationVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ ...transition, delay: 0.3 }}
                  >
                    <TextField
                      name="feeSubcategoryId"
                      variant="outlined"
                      label="Fee Subcategory"
                      select
                      value={feeSubcategoryId ?? ""}
                      onChange={(e: any) => setFeeSubCategoryId(e.target.value)}
                      fullWidth
                      style={{ width: "220px" }}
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
                {visibleCategory && (
                  <>
                    <motion.div
                      variants={formAnimationVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ ...transition, delay: 0.3 }}
                    >
                      <TextField
                        name="category"
                        variant="outlined"
                        select
                        label="Fee Category"
                        value={feeCategoryId ?? ""}
                        onChange={(e: any) => setFeeCategoryId(e.target.value)}
                        fullWidth
                        className="common-promotion-input"
                        size="small"
                        style={{ width: "220px" }}
                      >
                        <MenuItem value="">
                          <em className="text-gray-400">Select Fee Category</em>
                        </MenuItem>
                        {category?.map((row: any, index: number) => (
                          <MenuItem key={index} value={row?.id}>
                            {row?.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    </motion.div>
                  </>
                )}
                {visibleGender && (
                  <motion.div
                    variants={formAnimationVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ ...transition, delay: 0.3 }}
                  >
                    <TextField
                      name="gender"
                      variant="outlined"
                      select
                      style={{ width: "220px" }}
                      label="Gender"
                      value={genderId ?? ""}
                      onChange={(e: any) => setGenderId(e.target.value)}
                      fullWidth
                      className="common-promotion-input"
                      size="small"
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Gender</em>
                      </MenuItem>
                      {gender?.map((row: any, index: number) => (
                        <MenuItem key={index} value={row}>
                          {row}
                        </MenuItem>
                      ))}
                    </TextField>
                  </motion.div>
                )}
              </div>
              <Grid xs={12} sm={3} md={3} item>
                <Button
                  sx={{
                    textTransform: "none",
                  }}
                  onClick={() => {
                    getReport();
                  }}
                  color="primary"
                  className="!ml-[5px]  bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 !px-6  shadow-sm "
                >
                  {false ? (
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
      {subCategoryValue() === 1 ? (
        <FeeWaiverSubCategoryList handleRefresh={getReport} />
      ) : subCategoryValue() === 2 || subCategoryValue() === 3 ? (
        <FeeWaiverExemptionAndDeductionList handleRefresh={getReport} />
      ) : subCategoryValue() === 4 || subCategoryValue() === 5 ? (
        <FeeWaiverCategoryAndGenderList handleRefresh={getReport} />
      ) : (
        <div></div>
      )}
    </>
  );
}
