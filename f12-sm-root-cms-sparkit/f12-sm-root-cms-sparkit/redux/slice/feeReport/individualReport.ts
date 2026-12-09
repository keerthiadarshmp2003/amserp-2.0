import {
  InitialViewState,
} from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import IndividualStudentReport from "@/network/api/authenticated/feeReport/IndividualReport";
import {
  IndividualReport,
  ReceiptDetails,
} from "@/interface/feeReport/feeReport";

const initialState: InitialViewState = {
  data: {} as any,
  status: "idle",
  error: null,
  id: "",
};

export const fetchIndividualReport = createAsyncThunk(
  "data/fetchIndividualReport",
  async (args: { session: any; studentId: string }) => {
    try {
      let resData;
      const { session, studentId } = args;
      const api = new IndividualStudentReport();
      api.input(studentId);
      let res = await api.fetch(session);
      resData = res.data;
      if (res.success) {
        const data: IndividualReport = {
          student: resData?.s,
          receipt: resData?.r.map((row: any) => ({
            subFeeCategory: row.sfc,
            totalAmount: row.a,
            receiptCount: row.r,
            paymentDate: row.pd,
          })),
        };

        return { data: [data], studentId };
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

const individualReportSlice = createSlice({
  name: "subjectView",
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
      .addCase(fetchIndividualReport.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchIndividualReport.fulfilled,
        (
          state,
          action: PayloadAction<{ data: IndividualReport[]; studentId: string }>
        ) => {
          (state.status = "succeeded"), (state.data = action.payload.data[0]);
          state.id = action.payload.studentId;
        }
      )
      .addCase(
        fetchIndividualReport.rejected,
        (state, action: PayloadAction<any>) => {
          state.status = "failed";
          state.error = action.payload;
        }
      );
  },
});

export const { resetView } = individualReportSlice.actions;
export default individualReportSlice.reducer;
