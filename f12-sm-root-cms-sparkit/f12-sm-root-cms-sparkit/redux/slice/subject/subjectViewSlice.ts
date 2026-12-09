import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetSubject from "@/network/api/authenticated/subject/GetSubject";
import { SubjectView } from "@/interface/subject/subject";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchSubjectView = createAsyncThunk('data/fetchSubjectView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetSubject(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: SubjectView = {
                id: resData?.i,
                name: resData?.n,
                code: resData?.c,
                status: resData?.ia,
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


const subjectViewSlice = createSlice({
    name: "subjectView",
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
            .addCase(fetchSubjectView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSubjectView.fulfilled, (state, action: PayloadAction<{ data: SubjectView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchSubjectView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = subjectViewSlice.actions;
export default subjectViewSlice.reducer;