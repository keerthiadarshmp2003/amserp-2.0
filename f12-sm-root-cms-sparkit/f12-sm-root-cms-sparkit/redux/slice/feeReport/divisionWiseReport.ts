import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import DivisionWiseFeeReport from "@/network/api/authenticated/feeReport/DivisionWiseReport";
import { DivisionFeeReport } from "@/interface/feeReport/feeReport";

type RootState = {
  divisionReportStoreList: InitialListStateType;
};

export const fetchDivisionWiseFeeReport = createAsyncThunk(
  "data/fetchDivisionWiseFeeReport",
  async (
    args: { session: any; classId: string; divisionId: string },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.divisionReportStoreList;

    try {
      let data;
      const { session, classId, divisionId } = args;

      const api = new DivisionWiseFeeReport();
      api.input(classId, divisionId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        if (res.data && res.data?.result?.length > 0) {
          data = res.data.result.map((row: DivisionFeeReport) => ({
            name: row.n,
            uniqueId: row.ui,
            admissionNumber: row.an,
            class: row.c,
            division: row.d,
            receipt: row.r,
            paymentDate: row.pd,
            amount: row.a,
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

const divisionWiseFeeReportSlice = createSlice({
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
      .addCase(fetchDivisionWiseFeeReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchDivisionWiseFeeReport.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: DivisionFeeReport[];
            count: number;
            classId: string;
            divisionId: string;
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
        fetchDivisionWiseFeeReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  divisionWiseFeeReportSlice.actions;
export default divisionWiseFeeReportSlice.reducer;
