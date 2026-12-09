import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetAllocation from "@/network/api/authenticated/allocation/GetAllocation";
import { AllocationView } from "@/interface/allocation/allocation";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchAllocationView = createAsyncThunk('data/fetchAllocationView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetAllocation(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: AllocationView = {
                id: resData?.i,
                feeCategory: resData?.fc,
                feeSubcategory: resData?.sfc,
                feeFor: resData?.ff,
                class: resData?.c,
                division: resData?.d,
                student: resData?.s,
                amount: resData?.a,
                createdDate: resData?.cd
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


const allocationViewSlice = createSlice({
    name: "allocationView",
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
            .addCase(fetchAllocationView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAllocationView.fulfilled, (state, action: PayloadAction<{ data: AllocationView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchAllocationView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = allocationViewSlice.actions;
export default allocationViewSlice.reducer;