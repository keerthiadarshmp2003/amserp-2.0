import { InitialListStateType } from "@/interface/common/initialStateType";
import { FeewaiverList } from "@/interface/feewaiver/feewaiver";
import ListSearchFeewaiver from "@/network/api/authenticated/feewaiver/ListSearchFeeWaiver";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
  feewaiverStoreList: InitialListStateType;
};

export const fetchFeewaiverList = createAsyncThunk(
  "data/fetchFeewaiverList",
  async (
    args: {
      session: any;
      orgId: string;
      type?: number;
      subFeeCategoryId?: string;
      categoryId?: string;
      gender?: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.feewaiverStoreList;

    try {
      let data;
      const { session, orgId, type, subFeeCategoryId, categoryId, gender } =
        args;

      const api = new ListSearchFeewaiver();
      api.input(
        20,
        page,
        search,
        orgId,
        type,
        subFeeCategoryId,
        categoryId,
        gender
      );
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: FeewaiverList) => ({
          id: row.i,
          feecategory: row.fc,
          subfeecategory: row.sfc,
          ed: row.ed,
          categoryGender: row.cg,
          category: row.c,
          gender: row.g,
          deductionType: row.dt,
          deductionAmount: row.da,
        }));
        return { data, count, orgId };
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

const feewaiverListSlice = createSlice({
  name: "FeewaiverList",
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
      .addCase(fetchFeewaiverList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchFeewaiverList.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: FeewaiverList[];
            count: number;
            orgId: string;
          }>
        ) => {
          state.status = "succeeded";
          state.data = action.payload.data;
          state.count = action.payload.count;
          state.orgId = action.payload.orgId;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchFeewaiverList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  feewaiverListSlice.actions;
export default feewaiverListSlice.reducer;
