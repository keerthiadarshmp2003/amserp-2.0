import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSubCategoryWiseDueReport from "@/network/api/authenticated/report/ListSubFeeCategoryWiseDueReport";

type RootState = {
  subCategoryWiseDueReportStoreList: InitialListStateType;
};

export const fetchSubCategoryWiseDueReport = createAsyncThunk(
  "data/fetchSubCategoryWiseDueReport",
  async (
    args: {
      session: any;
      limit: number | any;
      dueDate: string;
      classId: string;
      divisionId: string | undefined;
      feeCategory: string;
      subCategoryId: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.subCategoryWiseDueReportStoreList;

    try {
      let data;
      const { session, limit, dueDate, classId, divisionId, feeCategory, subCategoryId } = args;
      const api = new ListSubCategoryWiseDueReport();
      api.input(limit, page, dueDate, classId, divisionId, feeCategory, subCategoryId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.resultArr.map((row: any) => ({
          // studentId: row?.si,
          studentName: row?.sn,
          uniqueId: row?.ui,
          regNo: row?.rn,
          guardianName: row?.gn,
          guardianPhone: row?.gp,
          dueAmount: row?.da ?? 0,
          fineAmount: row?.fa ?? 0,
          previousDueAmount: row?.pd ?? 0,
          total: row?.t,
        }));
        return { data, count };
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

const subCategoryWiseDueReportSlice = createSlice({
  name: "dateWiseReport",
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
      .addCase(fetchSubCategoryWiseDueReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSubCategoryWiseDueReport.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: any[];
            count: number;
          }>
        ) => {
          (state.status = "succeeded"), (state.data = action.payload.data);
          state.count = action.payload.count;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchSubCategoryWiseDueReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  subCategoryWiseDueReportSlice.actions;
export default subCategoryWiseDueReportSlice.reducer;
