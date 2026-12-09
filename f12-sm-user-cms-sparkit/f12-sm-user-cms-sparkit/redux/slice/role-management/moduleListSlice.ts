import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { SchoolList } from "../../../interface/school/school";
import { toast } from "react-toastify";
import { InitialListStateType } from "../../../interface/common/initialStateType";
import ModulesList from "@/network/api/authenticated/module/ModuleList";

type RootState = {
  modulesStoreList: InitialListStateType;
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

export const fetchModulesList = createAsyncThunk(
  "data/fetchModulesList",
  async (args: { session: any, roleId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search, } = state.modulesStoreList;

    try {
      let data;
      const { session, roleId } = args;

      const api = new ModulesList(roleId);
      let res = await api.fetch(session);
      if (res.success) {
        const count = res.meta.totalItems;
        data = res.data.map((row: any) => ({
          id: row.id,
          name: row.name,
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

const moduleListSlice = createSlice({
  name: "moduleList",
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
      .addCase(fetchModulesList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchModulesList.fulfilled,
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
        fetchModulesList.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { changepage, searchforlist, changecount } =
  moduleListSlice.actions;
export default moduleListSlice.reducer;
