import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetAcademic from "@/network/api/authenticated/academic/GetAcademic";
import { AcademicView } from "@/interface/academic/academic";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchAcademicView = createAsyncThunk('data/fetchAcademicView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetAcademic(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: AcademicView = {
                id: resData?.i,
                name: resData?.n,
                startDate: resData?.sd,
                endDate: resData?.ed,
                startMonth: resData?.sm,
                endMonth: resData?.em,
                status: resData?.ia,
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


const academicViewSlice = createSlice({
    name: "academicView",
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
            .addCase(fetchAcademicView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAcademicView.fulfilled, (state, action: PayloadAction<{ data: AcademicView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchAcademicView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = academicViewSlice.actions;
export default academicViewSlice.reducer;