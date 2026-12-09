import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import { paymentModeWiseReportList } from "@/interface/report/report";
import ListPaymentModeWiseReport from "@/network/api/authenticated/report/ListPaymentModeWiseReport";

type RootState = {
  paymentModeWiseStoreReportList: InitialListStateType;
};

export const fetchPaymentModeWiseReport = createAsyncThunk(
  "data/fetchPaymentModeWiseReport",
  async (args: { session: any, orgId: string, limit: number, startDate: string, endDate: string, modeOfPay: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.paymentModeWiseStoreReportList;

    try {
      let data;
      const { session, limit, orgId, endDate, startDate, modeOfPay } = args;
      const api = new ListPaymentModeWiseReport();
      api.input(limit, page, startDate, endDate, modeOfPay, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: paymentModeWiseReportList, index: number) => ({
          slNo: row?.fc === "Total" ? "" : index + 1,
          feeCategory: row?.fc,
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

const paymentModeWiseWiseFeeReportSlice = createSlice({
  name: "paymentModeWiseWiseReport",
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
      .addCase(fetchPaymentModeWiseReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchPaymentModeWiseReport.fulfilled,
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
        fetchPaymentModeWiseReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  paymentModeWiseWiseFeeReportSlice.actions;
export default paymentModeWiseWiseFeeReportSlice.reducer;
