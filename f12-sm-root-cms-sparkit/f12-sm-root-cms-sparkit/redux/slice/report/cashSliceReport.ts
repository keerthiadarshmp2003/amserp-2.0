import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import { cashReportList } from "@/interface/report/report";
import ListCashReport from "@/network/api/authenticated/report/ListCashWiseReport";

type RootState = {
  cashStoreReportList: InitialListStateType;
};

export const fetchCashReport = createAsyncThunk(
  "data/fetchCashReport",
  async (args: { session: any, orgId: string, limit: number, startDate: string, endDate: string, modeOfPay: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.cashStoreReportList;

    try {
      let data;
      const { session, limit, orgId, endDate, startDate, modeOfPay } = args;
      const api = new ListCashReport();
      api.input(limit, page, startDate, endDate, modeOfPay, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: cashReportList, index: number) => ({
          slNo: index + 1,
          cashier: row?.c ?? 0,
          cash: row?.cash ?? 0,
          online: row?.online ?? 0,
          cheque: row?.cheque ?? 0,
          "write-off": row?.["write-off"] ?? 0,
          neft: row?.neft ?? 0,
          total: row?.ta ?? 0,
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

const cashWiseFeeReportSlice = createSlice({
  name: "cashWiseReport",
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
      .addCase(fetchCashReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchCashReport.fulfilled,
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
        fetchCashReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  cashWiseFeeReportSlice.actions;
export default cashWiseFeeReportSlice.reducer;
