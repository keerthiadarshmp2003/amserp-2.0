import { InitialListStateType } from "@/interface/common/initialStateType";
import { SubCategoryList } from "@/interface/subcategory/subcategory";
import ListSearchSubCategory from "@/network/api/authenticated/subcategory/ListSearchSubCategory";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
  subcategoryStoreList: InitialListStateType;
};

export const fetchSubCategoryList = createAsyncThunk(
  "data/fetchSubCategoryList",
  async (
    args: { session: any; orgId: string; categoryId: string; type?: string },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.subcategoryStoreList;

    try {
      let data;
      const { session, orgId, categoryId, type } = args;

      const api = new ListSearchSubCategory();

      api.input(20, page, search, orgId, categoryId, type);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: SubCategoryList) => ({
          id: row.i,
          name: row.n,
          feeCategory: row.fc,
          feeType: row.ft,
          amount: row.a,
          createdDate: row.cd,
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

const subcategoryListSlice = createSlice({
  name: "SubCategoryList",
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
      .addCase(fetchSubCategoryList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSubCategoryList.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: SubCategoryList[];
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
        fetchSubCategoryList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  subcategoryListSlice.actions;
export default subcategoryListSlice.reducer;
