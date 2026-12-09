import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetDashboard from "@/network/api/authenticated/dashboard/GetDashboard";
import { DashboardTeacherView } from "@/interface/dashboard/dashboard";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchDashboardTeacherView = createAsyncThunk('data/fetchDashboardTeacherView', async (args: { session: any }) => {
    try {
        let resData;
        const { session } = args;
        const api = new GetDashboard(true);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: DashboardTeacherView = {
                totalStudent: resData?.sc,
                totalHomeWork: resData?.hwc,
                totalClassWork: resData?.cwc,
                files: resData?.f,
                attendance: resData?.attArr,
                birthday: resData?.bs,
                academicYear: resData?.ay,
                totalNotification: resData?.gc,
                notificationList: resData?.gn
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


const dashboardTeacherViewSlice = createSlice({
    name: "dashboardTeacherView",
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
            .addCase(fetchDashboardTeacherView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchDashboardTeacherView.fulfilled, (state, action: PayloadAction<{ data: DashboardTeacherView[] }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
            })
            .addCase(fetchDashboardTeacherView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = dashboardTeacherViewSlice.actions;
export default dashboardTeacherViewSlice.reducer;