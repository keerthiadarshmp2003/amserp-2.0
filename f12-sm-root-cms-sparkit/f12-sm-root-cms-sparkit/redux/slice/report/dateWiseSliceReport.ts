import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import { dateWiseReportList } from "@/interface/report/report";
import ListDateWiseReport from "@/network/api/authenticated/report/ListDateWiseReport";

type RootState = {
  dateWiseStoreReportList: InitialListStateType;
};

export const fetchDateWiseReport = createAsyncThunk(
  "data/fetchDateWiseReport",
  async (args: { session: any, orgId: string, limit: number, date: string, modeOfPay: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.dateWiseStoreReportList;

    try {
      let data;
      const { session, limit, orgId, modeOfPay, date } = args;
      const api = new ListDateWiseReport();
      api.input(limit, page, date, modeOfPay, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: dateWiseReportList, index: number) => {
          const {
            ui,
            an,
            n,
            c,
            d,
            f,
            di,
            r,
            oi,
            ti,
            ta,
            cb,
            i,
            ...rest
          } = row;

          return {
            slNo: ui === "Total" ? "" : index + 1,
            uniqueId: ui,
            admissionNo: an,
            studentName: n,
            class: c,
            division: d,
            ...rest,
            totalFine: f,
            totalDiscount: di,
            receiptNo: r,
            orderId: oi,
            transactionId: ti,
            totalAmount: ta,
            user: cb,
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

const dateWiseWiseFeeReportSlice = createSlice({
  name: "dateWiseWiseReport",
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
      .addCase(fetchDateWiseReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchDateWiseReport.fulfilled,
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
        fetchDateWiseReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  dateWiseWiseFeeReportSlice.actions;
export default dateWiseWiseFeeReportSlice.reducer;
