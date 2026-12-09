import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import {
  CourseFeeReport,
  DivisionFeeReport,
} from "@/interface/feeReport/feeReport";
import ClassWiseFeeReport from "@/network/api/authenticated/feeReport/ClassWiseReport";
import ClassWiseDueFeeReport from "@/network/api/authenticated/feeReport/ClassWiseDueReport";

type RootState = {
  classReportStoreList: InitialListStateType;
};

export const fetchClassWiseFeeReport = createAsyncThunk(
  "data/fetchClassWiseFeeReport",
  async (
    args: { session: any; classId: string; type: string },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.classReportStoreList;

    try {
      let data;
      const { session, classId, type } = args;

      const api =
        type === "due" ? new ClassWiseDueFeeReport() : new ClassWiseFeeReport();
      api.input(classId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        if (type === "due") {
          data = res.data.map((row: any) => row);
        } else {
          data = res.data.result.map((row: CourseFeeReport) => ({
            name: row.n,
            uniqueId: row.ui,
            admissionNumber: row.an,
            class: row.c,
            division: row.d,
          }));
        }

        return { data, count, classId };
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

const classWiseFeeReportSlice = createSlice({
  name: "ClassWiseFeeReportList",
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
      .addCase(fetchClassWiseFeeReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchClassWiseFeeReport.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: CourseFeeReport[];
            count: number;
            classId: string;
          }>
        ) => {
          state.status = "succeeded";
          state.data = action.payload.data;
          state.count = action.payload.count;
          state.classId = action.payload.classId;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchClassWiseFeeReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  classWiseFeeReportSlice.actions;
export default classWiseFeeReportSlice.reducer;
