import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetFeeReport from "@/network/api/authenticated/collection/GetFeeReport";
import { CollectionFeeReportView } from "@/interface/collection/collection";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchReport = createAsyncThunk('data/fetchReport', async (args: { session: any, id: string, studentId: string }) => {
    try {
        let resData;

        const { session, id, studentId } = args;
        const api = new GetFeeReport();
        api.input(id, studentId);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: CollectionFeeReportView = {
                studentData: resData?.sd,
                academicName: resData?.ac,
                feeList: resData?.l,
                modeofpay: resData?.m,
                receipt: resData?.r,
                paidAmount: resData?.ta,
                fineAmount: resData?.fa,
                className: resData?.c,
                division: resData?.d,
                totalDiscount: resData?.td,
                totalAmount: resData?.tav
            }

            return { data: [data], id };
        } else {
            // toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        // toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const feeReportViewSlice = createSlice({
    name: "feeReportView",
    initialState,
    reducers: {
        resetView: (state) => {
            state.data = [];
            state.status = 'idle';
            state.id = '';
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchReport.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchReport.fulfilled, (state, action: PayloadAction<{ data: CollectionFeeReportView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchReport.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = feeReportViewSlice.actions;
export default feeReportViewSlice.reducer;