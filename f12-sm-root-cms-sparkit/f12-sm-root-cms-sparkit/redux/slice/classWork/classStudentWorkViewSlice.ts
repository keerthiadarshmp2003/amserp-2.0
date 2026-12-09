import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetClassWork from "@/network/api/authenticated/classWork/GetClassWork";
import { ClassWorkView } from "@/interface/classWork/classWork";
import GetClassStudentWork from "@/network/api/authenticated/classWork/GetClassStudentWork";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchClassStudentWorkView = createAsyncThunk('data/fetchClassStudentWorkView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetClassStudentWork(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: ClassWorkView = {
                id: resData?.i,
                title: resData?.t,
                description: resData?.d,
                subject: resData?.su,
                students: resData?.s,
                status: resData?.ia,
                attachment: resData?.a,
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

const classStudentWorkViewSlice = createSlice({
    name: "classStudentWorkView",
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
            .addCase(fetchClassStudentWorkView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchClassStudentWorkView.fulfilled, (state, action: PayloadAction<{ data: ClassWorkView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchClassStudentWorkView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = classStudentWorkViewSlice.actions;
export default classStudentWorkViewSlice.reducer;