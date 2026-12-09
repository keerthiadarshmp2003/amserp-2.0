import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

import ListClassDueReport from "@/network/api/authenticated/report/ListClassDueReport";

type RootState = {
  classDueStoreReportList: InitialListStateType;
};

export const fetchClassDueReport = createAsyncThunk(
  "data/fetchClassDueReport",
  async (args: { session: any, orgId: string, limit: number, classId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.classDueStoreReportList;

    try {
      let data;
      const { session, limit, orgId, classId } = args;
      const api = new ListClassDueReport();
      api.input(limit, page, classId, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.resultArr.map((row: any, index: number) => {
          const {
            i,
            ui,
            an,
            rn,
            cn,
            dn,
            sn,
            gn,
            gp,
            t,
            ...rest
          } = row;

          return {
            slNo: index + 1,
            uniqueId: ui,
            admissionNo: rn,
            rollNo: rn,
            class: cn,
            division: dn,
            studentName: sn,
            guardianName: gn,
            guardianPhoneNumber: gp,
            total: t,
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

const classDueWiseFeeReportSlice = createSlice({
  name: "classDueWiseReport",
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
      .addCase(fetchClassDueReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchClassDueReport.fulfilled,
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
        fetchClassDueReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  classDueWiseFeeReportSlice.actions;
export default classDueWiseFeeReportSlice.reducer;
