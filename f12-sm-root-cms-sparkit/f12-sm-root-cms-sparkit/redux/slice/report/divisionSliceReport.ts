import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import { divisionReportList } from "@/interface/report/report";
import ListDivisionReport from "@/network/api/authenticated/report/ListDivisionReport";

type RootState = {
  divisionStoreReportList: InitialListStateType;
};

export const fetchDivisionReport = createAsyncThunk(
  "data/fetchDivisionReport",
  async (args: { session: any, orgId: string, limit: number, classId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.divisionStoreReportList;

    try {
      let data;
      const { session, limit, orgId, divisionId, classId } = args;
      const api = new ListDivisionReport();
      api.input(limit, page, classId, divisionId, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: divisionReportList, index: number) => ({
          slNo: index + 1,
         // id: row?.i,
          uniqueId: row?.ui,
          admissionNo: row?.an,
          rollNo: row?.rn,
          class: row?.cn,
          division: row?.dn,
          studentName: row?.n,
          guardianName: row?.pn,
          guardianPhoneNumber: row?.pm,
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

const divisionWiseFeeReportSlice = createSlice({
  name: "divisionWiseReport",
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
      .addCase(fetchDivisionReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchDivisionReport.fulfilled,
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
        fetchDivisionReport.rejected,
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
