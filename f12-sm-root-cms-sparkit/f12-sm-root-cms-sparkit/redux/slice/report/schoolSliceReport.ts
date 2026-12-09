import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSchoolReport from "@/network/api/authenticated/report/ListSchoolFeeReport";

type RootState = {
  schoolStoreReportList: InitialListStateType;
};

export const fetchSchoolReport = createAsyncThunk(
  "data/fetchSchoolReport",
  async (args: { session: any, orgId: string, limit: number, startDate: string, endDate: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.schoolStoreReportList;

    try {
      let data;
      const { session, limit, orgId, endDate, startDate } = args;
      const api = new ListSchoolReport();
      api.input(limit, page, startDate, endDate, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: any, index: number) => {
          const {
            si,
            ui,
            an,
            n,
            c,
            d,
            fwc,
            f,
            di,
            ta,
            pda,
            r,
            pd,
            ...rest
          } = row;

          return {
            slNo: index + 1,
            uniqueId: ui,
            admissioNo: an,
            studentName: n,
            class: c,
            division: d,
            feeWaiverCategory: fwc,
            totalFine: f ?? 0,
            totalReduction: di ?? 0,
            totalAmount: ta ?? 0,
            paidAmount: pda ?? 0,
            receipt: r,
            paidDate: pd,
            ...rest,
          };
        });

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

const schoolWiseFeeReportSlice = createSlice({
  name: "schoolWiseReport",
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
    cleandata: (state) => {
      state.data = []
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchoolReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSchoolReport.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: any[];
            count: number;
          }>
        ) => {
          state.status = "succeeded";
          state.data = action.payload.data;
          state.count = action.payload.count;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchSchoolReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount, cleandata } =
  schoolWiseFeeReportSlice.actions;
export default schoolWiseFeeReportSlice.reducer;
