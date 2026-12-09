import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudentList } from "@/interface/student/student";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ReceiptWiseReport from "@/network/api/authenticated/report/ListReceiptWiseReport";

type RootState = {
  receiptWiseReportStoreList: InitialListStateType;
};

export const fetchReceiptWiseReport = createAsyncThunk(
  "data/fetchReceiptWiseReport",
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
    const { page, search } = state.receiptWiseReportStoreList;

    try {
      let data;
      const { session, limit, startDate, endDate, methodOfPay } = args;
      const api = new ReceiptWiseReport();
      api.input(limit, page, startDate, endDate, methodOfPay);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.result.map((row: any, index: number) => {
          const {
            i,
            r,
            s,
            c,
            d,
            n,
            a,
            f,
            di,
            ta,
            m,
            re,
            cb,
            ...rest
          } = row;

          return {
            slNo: index + 1,
            receiptNo: r,
            session: s,
            class: c,
            division: d,
            studentName: n,
            amount: a,
            fine: f,
            discount: di,
            totalAmount: ta,
            modeOfPay: m,
            remarks: re,
            collectedBy: cb,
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

const receiptWiseReportSlice = createSlice({
  name: "ReceiptWiseReport",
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
      .addCase(fetchReceiptWiseReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchReceiptWiseReport.fulfilled,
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
        fetchReceiptWiseReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  receiptWiseReportSlice.actions;
export default receiptWiseReportSlice.reducer;
