import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import { feeWaiverReportList } from "@/interface/report/report";
import ListFeeWaiverReport from "@/network/api/authenticated/report/ListFeeWaiverReport";

type RootState = {
  feeWaiverStoreReportList: InitialListStateType;
};

export const fetchFeeWaiverReport = createAsyncThunk(
  "data/fetchFeeWaiverReport",
  async (args: {
    session: any, orgId: string, limit: number, feeWaiverId: string,
    feeCategoryId: string,
    subfeeCategoryId: string,
  }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.feeWaiverStoreReportList;

    try {
      let data;
      const { session, limit, orgId, feeWaiverId, feeCategoryId, subfeeCategoryId, } = args;
      const api = new ListFeeWaiverReport();
      api.input(limit, page, feeWaiverId, feeCategoryId, subfeeCategoryId, orgId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data?.result.map((row: feeWaiverReportList, index: number) => ({
          slNo: index + 1,
          id: row?.i,
          uniqueId: row?.ui,
          admissionNo: row?.an,
          rollNo: row?.rn,
          student: row?.n,
          class: row?.cn,
          division: row?.dn,
          gender: row?.g,
          feeWaiverCategory: row?.fwc,
          dateOfBirth: row?.dob,
          guardianName: row?.pn,
          guardianPhoneNumber: row?.pm,
          guardianAddress: row?.pa,
          guardianEmail: row?.pe,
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

const feeWaiverWiseFeeReportSlice = createSlice({
  name: "feeWaiverWiseReport",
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
      .addCase(fetchFeeWaiverReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchFeeWaiverReport.fulfilled,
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
        fetchFeeWaiverReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  feeWaiverWiseFeeReportSlice.actions;
export default feeWaiverWiseFeeReportSlice.reducer;
