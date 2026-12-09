import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudentList } from "@/interface/student/student";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import GroupCategoryWiseReport from "@/network/api/authenticated/report/ListGroupCategoryWiseReport";

type RootState = {
  groupCategoryWiseReportStoreList: InitialListStateType;
};

export const fetchGroupCategoryWiseReport = createAsyncThunk(
  "data/fetchGroupCategoryWiseReport",
  async (
    args: {
      session: any,
      limit: number | any,
      startDate: string,
      endDate: string,
      methodOfPay: string | any,
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.groupCategoryWiseReportStoreList;

    try {
      let data;
      const { session, limit, startDate, endDate, methodOfPay } = args;
      const api = new GroupCategoryWiseReport();
      api.input(limit, page, startDate, endDate, methodOfPay);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.result.map((row: any, index: number) => ({
          slNo: row?.fc ? index + 1 : "",
          feeCategory: row?.fc || "Total",
          amount: row?.ta || row?.total,
          fine: row?.f ?? 0,
          discount: row?.di ?? 0,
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

const groupCategoryWiseReportSlice = createSlice({
  name: "receiptWiseReport",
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
      .addCase(fetchGroupCategoryWiseReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchGroupCategoryWiseReport.fulfilled,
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
        fetchGroupCategoryWiseReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  groupCategoryWiseReportSlice.actions;
export default groupCategoryWiseReportSlice.reducer;
