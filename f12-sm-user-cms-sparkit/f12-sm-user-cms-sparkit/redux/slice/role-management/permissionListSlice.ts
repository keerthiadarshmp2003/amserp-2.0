import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialListStateType } from "../../../interface/common/initialStateType";
import PermissionList from "@/network/api/authenticated/module/PermissionList";

type RootState = {
  permissionStoreList: InitialListStateType;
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

export const fetchPermissionList = createAsyncThunk(
  "data/fetchPermissionList",
  async (
    args: { session: any; roleId: string; modName: string },
    { getState }
  ) => {
    const state = getState() as RootState;
    const { page, search } = state.permissionStoreList;

    try {
      let data;
      const { session, roleId, modName } = args;

      const api = new PermissionList(roleId);
      api.input(modName);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: any) => ({
          label: row.l,
          reference: row.r,
          isSelected: row.is,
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

const permissionListSlice = createSlice({
  name: "permissionList",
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
      .addCase(fetchPermissionList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchPermissionList.fulfilled,
        (state, action: PayloadAction<{ data: any[]; count: number }>) => {
          (state.status = "succeeded"), (state.data = action.payload.data);
          state.count = action.payload.count;

          const isPageOrSearchChanged =
            initialState.page !== state.page ||
            initialState.search !== state.search;
          state.isChange = isPageOrSearchChanged;
        }
      )
      .addCase(
        fetchPermissionList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  permissionListSlice.actions;
export default permissionListSlice.reducer;
