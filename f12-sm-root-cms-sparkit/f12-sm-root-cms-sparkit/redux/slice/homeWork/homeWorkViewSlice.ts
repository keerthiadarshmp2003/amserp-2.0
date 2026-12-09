import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetHomeWork from "@/network/api/authenticated/homeWork/GetHomeWork";
import { HomeWorkView } from "@/interface/homeWork/homeWork";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchHomeWorkView = createAsyncThunk('data/fetchHomeWorkView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetHomeWork(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: HomeWorkView = {
                id: resData?.i,
                title: resData?.t,
                description: resData?.d,
                dueDate: resData?.dd,
                subject: resData?.su,
                status: resData?.ia,
                attachment: resData?.a,
                students: resData?.s,
                createdDate: resData?.cd,
                createdBy: resData?.cb,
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


const homeWorkViewSlice = createSlice({
    name: "homeWorkView",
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
            .addCase(fetchHomeWorkView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchHomeWorkView.fulfilled, (state, action: PayloadAction<{ data: HomeWorkView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchHomeWorkView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = homeWorkViewSlice.actions;
export default homeWorkViewSlice.reducer;