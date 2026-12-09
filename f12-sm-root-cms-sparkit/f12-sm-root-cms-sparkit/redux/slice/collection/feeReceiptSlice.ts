import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetFeeReceipt from "@/network/api/authenticated/collection/GetFeeReceipt";
const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchReceipt = createAsyncThunk('data/fetchReceipt', async (args: { session: any, orgId: string }) => {
    try {
        let resData;
        const { session, orgId } = args;
        const api = new GetFeeReceipt();
        api.input(orgId);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: any = {
                receipt: resData?.r,
                academicName: resData?.ac,
                feeList: resData?.l,
                paidAmount: resData?.ta,
                fineAmount: resData?.fa,
                className: resData?.c,
                division: resData?.d,
            }

            return { data: [data], orgId };
        } else {
            // toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        // toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const feeReceiptViewSlice = createSlice({
    name: "feeReceiptView",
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
            .addCase(fetchReceipt.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchReceipt.fulfilled, (state, action: PayloadAction<{ data: any[], orgId: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.orgId;
            })
            .addCase(fetchReceipt.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = feeReceiptViewSlice.actions;
export default feeReceiptViewSlice.reducer;