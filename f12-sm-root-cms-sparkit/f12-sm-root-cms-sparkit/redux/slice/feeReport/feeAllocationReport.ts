import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import FeeAllocationReport from "@/network/api/authenticated/feeReport/AllocationReport";

type RootState = {
  subCategoryWiseFeeAllocationReportStoreList: InitialListStateType;
};

// ("Sub Category Wise" : 1)
// ("Batch Wise": 2)
// ("Student": 3)

export const fetchSubCategoryWiseFeeAllocationReport = createAsyncThunk(
  "data/fetchFeeAllocationReport",
  async (
    args: {
      session: any;
      classId?: string;
      type?: number;
      subFeeCategory?: string;
      divisionId?: string;
      studentId?: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.subCategoryWiseFeeAllocationReportStoreList;

    try {
      let data;
      const { session, classId, divisionId, type, studentId, subFeeCategory } =
        args;

      const api = new FeeAllocationReport();
      api.input(classId, type, subFeeCategory, divisionId, studentId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        if (res.data && res.data?.length > 0) {
          data = res.data.map((row: any) => ({
            id: row.i,
            feeCategory: row.fc,
            subFeeCategory: row.sfc,
            amount: row.a,
            class: row.c,
            division: row.d,
            studentName: row.s,
            feeFor: row.ff,
            createdDate: row.cd,
            feeType: row.ft,
          }));
        }
        return { data, count, classId, divisionId };
      } else {
        toast.error(res.meta.message);
        throw new Error("Failed to fetch data");
      }
    } catch (error) {
      toast.error("Something went wrong!");
      throw Error("Failed to fetch data");
    }
  }
);

const subCategoryFeeAllocationReportSlice = createSlice({
  name: "DivisionWiseFeeReportList",
  initialState: initialOrgState,
  reducers: {
    changepage: (state, action) => {
      state.page = action.payload;
    },
    searchforlist: (state, action) => {
      state.search = action.payload;
    },
    changecount: (state, action) => {
      state.count = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubCategoryWiseFeeAllocationReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSubCategoryWiseFeeAllocationReport.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: any[];
            count: number;
            classId?: string;
            divisionId?: string;
          }>
        ) => {
          state.status = "succeeded";
          state.data = action.payload.data;
          state.count = action.payload.count;
          state.classId = action.payload.classId;
          state.divisionId = action.payload.divisionId;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchSubCategoryWiseFeeAllocationReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  subCategoryFeeAllocationReportSlice.actions;
export default subCategoryFeeAllocationReportSlice.reducer;
