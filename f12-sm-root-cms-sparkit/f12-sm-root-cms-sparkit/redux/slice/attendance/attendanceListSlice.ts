import { InitialListStateType } from "@/interface/common/initialStateType";
import { AttendanceList } from "@/interface/attendance/attendance";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchAttendance from "@/network/api/authenticated/Attendance/ListSearchAttendance";


type RootState = {
    attendanceStoreList: InitialListStateType;
};

export const fetchAttendanceList = createAsyncThunk('data/fetchAttendanceList', async (args: { session: any, classId: string, divisionId: string, date: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.attendanceStoreList;
    try {
        let data;
        const { session, classId, divisionId, date } = args;
        const api = new ListSearchAttendance();
        api.input(20, page, search, classId, divisionId, date);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            const isAdded = res.meta.ia
            data = res.data.map((row: AttendanceList) => ({
                si: row.si,
                id: row.id,
                rn: row.rn,
                ron: row.ron,
                n: row.n,
                gn: row.gn,
                gm: row.gm,
                ip: row.ip,
                il: row.il,
                r: row.r,
            }));
            return { data, count, isAdded }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const attendanceListSlice = createSlice({
    name: "AttendanceList",
    initialState: initialOrgState,
    reducers: {
        changepage: (state, action) => {
            state.page = action.payload
        },
        searchforlist: (state, action) => {
            state.search = action.payload
        },
        changecount: (state, action) => {
            state.count = action.payload
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAttendanceList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAttendanceList.fulfilled, (state, action: PayloadAction<{ data: AttendanceList[], count: number, isAdded: boolean }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.isAdded = action.payload.isAdded;
                state.count = action.payload.count;

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAttendanceList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = attendanceListSlice.actions;
export default attendanceListSlice.reducer;