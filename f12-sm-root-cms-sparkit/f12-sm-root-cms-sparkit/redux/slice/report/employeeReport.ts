import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import EmployeeReport from "@/network/api/authenticated/report/ListEmployeeReport";

type RootState = {
  employeeReportStoreList: InitialListStateType;
};

export const fetchEmployeeReport = createAsyncThunk(
  "data/fetchEmployeeReport",
  async (args: { session: any; limit: any }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.employeeReportStoreList;

    try {
      let data;
      const { session, limit, } = args;
      const api = new EmployeeReport();
      api.input(limit, page);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.result.map((row: any, index: number) => ({
          slNo: index + 1,
          firstName: row.fn,
          lastName: row.ln,
          gender: row.g,
          phoneNumber: row.ph,
          mobile: row.m,
          email: row.e,
          education: row.ed,
          occupation: row.oc,
          address: row.ad,
          city: row.c,
          pin: row.p,
          country: row.c,
          state: row.st,
          createdDate: row.cd,
          uniqueId: row.ui,
          role: row.r,
          designation: row.d,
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

const employeeReportSlice = createSlice({
  name: "employeeReportList",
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
      .addCase(fetchEmployeeReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchEmployeeReport.fulfilled,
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
        fetchEmployeeReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  employeeReportSlice.actions;
export default employeeReportSlice.reducer;
