import { InitialListStateType } from "@/interface/common/initialStateType";
import { AttendanceCommonList, AttendanceList } from "@/interface/attendance/attendance";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchCommonAttendance from "@/network/api/authenticated/Attendance/ListSearchCommonAttendance";
import ListSearchAbsence from "@/network/api/authenticated/Attendance/ListSearchAbsence";


type RootState = {
    attendanceStoreList: InitialListStateType;
};

export const fetchAbsenceList = createAsyncThunk('data/fetchAbsenceList', async (args: { session: any, classId: string, divisionId: string, date: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.attendanceStoreList;

    try {
        let data;
        const { session, classId, divisionId, date, } = args;

        const api = new ListSearchAbsence();
        api.input(20, page, search, classId, divisionId, date,);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: AttendanceList) => ({
                si: row.si,
                rn: row.rn,
                ron: row.ron,
                n: row.n,
                gn: row.gn,
                gm: row.gm,
                ip: row.ip,
                il: row.il,
                r: row.r,
            }));
            return { data, count }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})

const attendanceAbsenceListSlice = createSlice({
    name: "AttendanceAbsenceList",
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
            .addCase(fetchAbsenceList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAbsenceList.fulfilled, (state, action: PayloadAction<{ data: AttendanceList[], count: number }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAbsenceList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = attendanceAbsenceListSlice.actions;
export default attendanceAbsenceListSlice.reducer;