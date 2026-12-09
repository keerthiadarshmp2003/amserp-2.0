import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListCollectiveReport from "@/network/api/authenticated/report/ListCollectiveReport";

type RootState = {
  collectiveStoreReportList: InitialListStateType;
};

export const fetchCollectiveReport = createAsyncThunk(
  "data/fetchCollectiveReport",
  async (args: { session: any, orgId: string, limit: number, startDate: string, endDate: string, modeOfPay: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.collectiveStoreReportList;

    try {
      let data;
      const { session, limit, orgId, endDate, startDate, modeOfPay } = args;
      const api = new ListCollectiveReport();
      api.input(limit, page, startDate, endDate, modeOfPay, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: any, index: number) => {
          const {
            i,
            n,
            ui,
            an,
            fwc,
            c,
            d,
            r,
            t,
            pd,
            re,
            a,
            f,
            di,
            ta,
            ...rest
          } = row;

          return {
            slNo: index + 1,
            uniqueId: ui,
            admissionNo: an,
            feeWaiverCategory: fwc ?? "NA",
            studentName: n,
            paymentType: t,
            class: c,
            division: d,
            amount: a,
            totalFine: f,
            totalDiscount: di,
            totalAmount: ta,
            receiptNo: r,
            paidDate: pd,
            remark: re,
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

const collectiveFeeReportSlice = createSlice({
  name: "collectiveReport",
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
      .addCase(fetchCollectiveReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchCollectiveReport.fulfilled,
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
        fetchCollectiveReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount, cleandata } =
  collectiveFeeReportSlice.actions;
export default collectiveFeeReportSlice.reducer;
