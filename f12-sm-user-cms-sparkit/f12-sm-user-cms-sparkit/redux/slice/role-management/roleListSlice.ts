import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { SchoolList } from "../../../interface/school/school";
import { toast } from "react-toastify";
import { InitialListStateType } from "../../../interface/common/initialStateType";
import RoleListManagement from "@/network/api/authenticated/role-management/RoleList";

type RootState = {
  roleManagementStoreList: InitialListStateType;
};

const initialState: InitialListStateType = {
  data: [],
  isChange: false,
  status: "idle",
  error: null,
  count: 0,
  search: "",
  page: 1,
  orgId: "",
};

export const fetchRoleList = createAsyncThunk(
  "data/fetchRoleList",
  async (args: { session: any }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.roleManagementStoreList;

    try {
      let data;
      const { session } = args;

      const api = new RoleListManagement();
      api.input(20, page, search, "");
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: any) => ({
          id: row.i,
          reference: row.r,
          name: row.n,
          status: row.ia,
          createdDate: row.cd,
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

const roleListSlice = createSlice({
  name: "roleListSlice",
  initialState,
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
      .addCase(fetchRoleList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchRoleList.fulfilled,
        (state, action: PayloadAction<{ data: any[]; count: number }>) => {
          (state.status = "succeeded"), (state.data = action.payload.data);
          state.count = action.payload.count;

          const isPageOrSearchChanged =
            initialState.page !== state.page ||
            initialState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(fetchRoleList.rejected, (state, action: PayloadAction<any>) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { changepage, searchforlist, changecount } = roleListSlice.actions;
export default roleListSlice.reducer;
