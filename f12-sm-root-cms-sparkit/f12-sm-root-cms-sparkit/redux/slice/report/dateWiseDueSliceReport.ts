import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudentList } from "@/interface/student/student";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListDateWiseReport from "@/network/api/authenticated/report/ListDateWiseDueReport";

type RootState = {
  dateWiseDueReportStoreList: InitialListStateType;
};

export const fetchDateDueWiseReport = createAsyncThunk(
  "data/fetchDateWiseDueReport",
  async (
    args: {
      session: any;
      limit: number | any;
      dueDate: string;
      classId: string;
      divisionId: string | undefined;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.dateWiseDueReportStoreList;

    try {
      let data;
      const { session, limit, dueDate, classId, divisionId } = args;
      const api = new ListDateWiseReport();
      api.input(limit, page, dueDate, classId, divisionId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.resultArr.map((row: any) => ({
         // studentId: row?.si,
          studentName: row?.sn,
          uniqueId: row?.ui,
          regNo: row?.rn,
          guardianName: row?.gn,
          guardianPhone: row?.gp,
          dueAmount: row?.da,
          fineAmount: row?.fa,
          previousDueAmount: row?.pd,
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

const dateWiseDueReportSlice = createSlice({
  name: "dateWiseReport",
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
      .addCase(fetchDateDueWiseReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchDateDueWiseReport.fulfilled,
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
        fetchDateDueWiseReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  dateWiseDueReportSlice.actions;
export default dateWiseDueReportSlice.reducer;
