import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetStaff from "@/network/api/authenticated/staff/GetStaff";
import { StaffView } from "@/interface/staff/staff";
import GetRole from "@/network/api/authenticated/role-management/GetRole";

const initialState: InitialViewState = {
  data: {} as any,
  status: "idle",
  error: null,
  id: "",
};

export const fetchRoleView = createAsyncThunk(
  "data/fetchRoleView",
  async (args: { session: any; id: string }) => {
    try {
      let resData;
      const { session, id } = args;
      const api = new GetRole(id);
      let res = await api.fetch(session);
      resData = res.data;
      if (res.success) {
        const data: any = {
          id: resData.i,
          reference: resData.r,
          name: resData.n,
          status: resData.ia,
          createdDate: resData.cd,
        };

        return { data: [data], id };
      } else {
        // toast.error(res.meta.message)
        throw new Error("Failed to fetch data");
      }
    } catch (error) {
      // toast.error("Something went wrong!")
      throw Error("Failed to fetch data");
    }
  }
);

const roleViewSlice = createSlice({
  name: "roleView",
  initialState,
  reducers: {
    resetView: (state) => {
      state.data = [];
      state.status = "idle";
      state.id = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoleView.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchRoleView.fulfilled,
        (state, action: PayloadAction<{ data: any[]; id: string }>) => {
          (state.status = "succeeded"), (state.data = action.payload.data[0]);
          state.id = action.payload.id;
        }
      )
      .addCase(fetchRoleView.rejected, (state, action: PayloadAction<any>) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { resetView } = roleViewSlice.actions;
export default roleViewSlice.reducer;
