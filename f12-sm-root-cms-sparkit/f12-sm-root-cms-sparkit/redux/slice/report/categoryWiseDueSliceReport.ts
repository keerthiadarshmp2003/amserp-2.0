import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudentList } from "@/interface/student/student";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

import ListCategoryWiseDueReport from "@/network/api/authenticated/report/ListCategoryWiseDueReport";

type RootState = {
  categoryWiseDueReportStoreList: InitialListStateType;
};

export const fetchCategoryWiseDueReport = createAsyncThunk(
  "data/fetchCategoryWiseDueReport",
  async (
    args: {
      session: any;
      limit: number | any;
      dueDate: string;
      classId: string;
      divisionId: string | undefined;
      feeCategory: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.categoryWiseDueReportStoreList;

    try {
      let data;
      const { session, limit, dueDate, classId, divisionId, feeCategory } =
        args;
      const api = new ListCategoryWiseDueReport();
      api.input(limit, page, dueDate, classId, divisionId, feeCategory);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.resultArr.map((row: any) => {
          const { si, sn, ui, rn, gn, gp, da, fa, pd, t, ...rest } = row;

          return {
            studentName: sn,
            uniqueId: ui,
            regNo: rn,
            guardianName: gn,
            guardianPhone: gp,
            dueAmount: da ?? 0,
            fineAmount: fa ?? 0,
            previousDueAmount: pd ?? 0,
            total: t,
            ...rest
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

const categoryWiseDueReportReportSlice = createSlice({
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
      .addCase(fetchCategoryWiseDueReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchCategoryWiseDueReport.fulfilled,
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
        fetchCategoryWiseDueReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  categoryWiseDueReportReportSlice.actions;
export default categoryWiseDueReportReportSlice.reducer;
