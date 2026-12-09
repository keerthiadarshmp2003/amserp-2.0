import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListCourseWisePaidReport from "@/network/api/authenticated/report/ListCourseWisePaidReport";

type RootState = {
  courseWisePaidReportStoreList: InitialListStateType;
};

export const fetchCourseWisePaidReport = createAsyncThunk(
  "data/fetchCourseWisePaidReport",
  async (
    args: {
      session: any;
      limit: number | any;
      classId: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.courseWisePaidReportStoreList;

    try {
      let data;
      const { session, limit, classId } = args;
      const api = new ListCourseWisePaidReport();
      api.input(limit, page, classId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.resultArray.map((row: any) => ({
          // id: row?.id,
          uniqueId: row?.ui,
          // regNo: row?.rn,
          admissionNumber: row?.an,
          name: row?.n,
          className: row?.c,
          division: row?.d,
          previousYearAmount: row?.pya ?? 0,
          currentYearAmount: row?.cya ?? 0,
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

const courseWisePaidReportSlice = createSlice({
  name: "courseWisePaidReport",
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
    cleandata: (state) => {
      state.data = []
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourseWisePaidReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchCourseWisePaidReport.fulfilled,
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
        fetchCourseWisePaidReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount, cleandata } =
  courseWisePaidReportSlice.actions;
export default courseWisePaidReportSlice.reducer;
