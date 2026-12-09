import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetDashboard from "@/network/api/authenticated/dashboard/GetDashboard";
import { DashboardView } from "@/interface/dashboard/dashboard";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchDashboardView = createAsyncThunk('data/fetchDashboardView', async (args: { session: any }) => {
    try {
        let resData;
        const { session } = args;
        const api = new GetDashboard(false);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: DashboardView = {
                totalStudent: resData?.ts,
                totatStaff: resData?.te,
                totalClass: resData?.tc,
                totalDivision: resData?.tb,
                attendance: resData?.attArr,
                birthday: resData?.bs,
                academicYear: resData?.ay,
            }
            return { data: [data] };
        } else {
            // toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        // toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const dashboardViewSlice = createSlice({
    name: "dashboardView",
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
            .addCase(fetchDashboardView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchDashboardView.fulfilled, (state, action: PayloadAction<{ data: DashboardView[] }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
            })
            .addCase(fetchDashboardView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = dashboardViewSlice.actions;
export default dashboardViewSlice.reducer;