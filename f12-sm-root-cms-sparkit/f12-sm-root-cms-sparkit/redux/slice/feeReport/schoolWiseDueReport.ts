import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import SchoolWiseDueFeeReport from "@/network/api/authenticated/feeReport/SchoolWiseDueReport";

type RootState = {
  schoolWiseDueReportStoreList: InitialListStateType;
};

export const fetchSchoolsWiseFeeReport = createAsyncThunk(
  "data/fetchSchoolWiseDueFeeReport",
  async (args: { session: any }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.schoolWiseDueReportStoreList;

    try {
      let data;
      const { session } = args;
      const api = new SchoolWiseDueFeeReport();
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: any) => row);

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

const schoolWiseDueFeeReportSlice = createSlice({
  name: "SchoolWiseDueFeeReportList",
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
      .addCase(fetchSchoolsWiseFeeReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSchoolsWiseFeeReport.fulfilled,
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
        fetchSchoolsWiseFeeReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  schoolWiseDueFeeReportSlice.actions;
export default schoolWiseDueFeeReportSlice.reducer;
