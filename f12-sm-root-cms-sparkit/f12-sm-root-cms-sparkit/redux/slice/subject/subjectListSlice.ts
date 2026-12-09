import { InitialListStateType } from "@/interface/common/initialStateType";
import { SubjectList } from "@/interface/subject/subject";
import ListSearchSubject from "@/network/api/authenticated/subject/ListSearchSubject";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
  subjectStoreList: InitialListStateType;
};

export const fetchSubjectList = createAsyncThunk(
  "data/fetchSubjectList",
  async (
    args: { session: any; orgId: string; isActive?: boolean },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.subjectStoreList;

    try {
      let data;
      const { session, orgId, isActive } = args;

      const api = new ListSearchSubject();
      api.input(20, page, search, orgId, isActive);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: SubjectList) => ({
          id: row.i,
          name: row.n,
          code: row.c,
          createdDate: row.cd,
          status: row.ia,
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

const subjectListSlice = createSlice({
  name: "SubjectList",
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
      .addCase(fetchSubjectList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchSubjectList.fulfilled,
        (
          state,
          action: PayloadAction<{
            data: SubjectList[];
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
        fetchSubjectList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  subjectListSlice.actions;
export default subjectListSlice.reducer;
