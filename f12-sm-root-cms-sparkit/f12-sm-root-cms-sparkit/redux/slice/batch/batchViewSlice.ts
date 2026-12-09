import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetBatch from "@/network/api/authenticated/batch/GetBatch";
import { BatchView } from "@/interface/batch/batch";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchBatchView = createAsyncThunk('data/fetchBatchView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetBatch(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: BatchView = {
                id: resData?.i,
                name: resData?.n,
                startDate: resData?.sd,
                endDate: resData?.ed,
                maxNumberStudent: resData?.mns,
                className: resData?.cn,
                classTeacherName: resData?.ct,
                classTeacherId: resData?.ti,
                timetableImgUrl: resData?.tim,
                status: resData?.ia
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


const batchViewSlice = createSlice({
    name: "batchView",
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
            .addCase(fetchBatchView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchBatchView.fulfilled, (state, action: PayloadAction<{ data: BatchView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchBatchView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = batchViewSlice.actions;
export default batchViewSlice.reducer;