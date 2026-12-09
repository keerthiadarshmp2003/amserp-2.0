import { InitialListStateType } from "@/interface/common/initialStateType";
import {
  CollectionList,
  CollectionPaidList,
  DeletedReceipts,
} from "@/interface/collection/collection";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import DeletedReceiptsList from "@/network/api/authenticated/collection/DeletedReceiptsList";

type RootState = {
  feePaidStoreList: InitialListStateType;
};

export const fetchDeleteReceiptsList = createAsyncThunk(
  "data/fetchDeleteReceiptsList",
  async (
    args: {
      session: any;
      studentId: string;
      classId: string;
      divisionId: string;
      academicId: string;
    },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.feePaidStoreList;

    try {
      let data;
      const { session, studentId, classId, divisionId, academicId } = args;
      const api = new DeletedReceiptsList();
      api.input(20, page, search, studentId, classId, divisionId, academicId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: DeletedReceipts) => ({
          id: row.i,
          amount: row.a,
          subFeeCategory: row.sfc,
          receiptNumber: row.r,
          paymentDate: row.pd,
          deletedDate: row.dd,
          deletedBy: row.db,
          remark: row.re,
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

const deleteReceiptsSlice = createSlice({
  name: "DeleteReceiptsSlice",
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
      .addCase(fetchDeleteReceiptsList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchDeleteReceiptsList.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: CollectionList[];
            count: number;
          }>
        ) => {
          state.status = "succeeded";
          state.data = action.payload.data;
          state.count = action.payload.count;
          // state.orgId = action.payload.orgId;

          const isPageOrSearchChanged =
            initialOrgState.page !== state.page ||
            initialOrgState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchDeleteReceiptsList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  deleteReceiptsSlice.actions;
export default deleteReceiptsSlice.reducer;
