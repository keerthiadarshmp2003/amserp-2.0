import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetClass from "@/network/api/authenticated/class/GetClass";
import { ClassView } from "@/interface/class/class";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchClassView = createAsyncThunk('data/fetchClassView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetClass(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: ClassView = {
                id: resData?.i,
                academicId: resData?.ai,
                className: resData?.n,
                classCode: resData?.c,
                attendenceType: resData?.at,
                minAttendence: resData?.ma,
                totalWorkingDays: resData?.twd,
                syllabusName: resData?.s,
                description: resData?.d,
                syllabusImgUrl: resData?.sim,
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


const classViewSlice = createSlice({
    name: "classView",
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
            .addCase(fetchClassView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchClassView.fulfilled, (state, action: PayloadAction<{ data: ClassView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchClassView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = classViewSlice.actions;
export default classViewSlice.reducer;