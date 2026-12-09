import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSchoolDueSliceReportReport from "@/network/api/authenticated/report/ListSchoolWiseDueReport";

type RootState = {
  schoolDueSliceReportStoreReportList: InitialListStateType;
};

export const fetchSchoolDueSliceReportReport = createAsyncThunk(
  "data/fetchSchoolDueSliceReportReport",
  async (args: { session: any, orgId: string, limit: number, date: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.schoolDueSliceReportStoreReportList;

    try {
      let data;
      const { session, limit, orgId, date } = args;
      const api = new ListSchoolDueSliceReportReport();
      api.input(limit, page, date, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;

        data = res.data?.resultArr.map((row: any, index: number) => ({
          slNo: index + 1,
          admissionNo: row?.rn,
          class: row?.cn,
          division: row?.dn,
          studentName: row?.sn,
          total: row?.t,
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

const schoolDueSliceReportWiseFeeReportSlice = createSlice({
  name: "schoolDueSliceReportWiseReport",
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
      .addCase(fetchSchoolDueSliceReportReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSchoolDueSliceReportReport.fulfilled,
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
        fetchSchoolDueSliceReportReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  schoolDueSliceReportWiseFeeReportSlice.actions;
export default schoolDueSliceReportWiseFeeReportSlice.reducer;
