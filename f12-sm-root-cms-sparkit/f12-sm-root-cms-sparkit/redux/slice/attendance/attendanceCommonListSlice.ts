import { InitialListStateType } from "@/interface/common/initialStateType";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchCommonAttendance from "@/network/api/authenticated/Attendance/ListSearchCommonAttendance";
import { AttendanceData, TransformedData } from "@/interface/attendance/attendance";


type RootState = {
    attendanceStoreList: InitialListStateType;
};

export const fetchCommonAttendanceList = createAsyncThunk('data/fetchCommonAttendanceList', async (args: { session: any, classId: string, divisionId: string, fromDate: string, toDate: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.attendanceStoreList;
    try {
        let data;
        const { session, classId, divisionId, fromDate, toDate } = args;
        const api = new ListSearchCommonAttendance();
        api.input(20, page, search, classId, divisionId, fromDate, toDate);
        let res = await api.fetch(session);
        if (res.success) {
            const transformedData = transformData(res.data);
            const count = res.meta.totalItems;
            return { data: transformedData, count };
        } else {
            toast.error(res.meta.message);
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const transformData = (data: any): TransformedData => {
    const dataByStudent: { [studentName: string]: { [date: string]: AttendanceData } } = {};
    const dates: Set<string> = new Set();

    data.forEach((entry: any) => {
        const date: string = Object.keys(entry)[0];
        dates.add(date);
        entry[date].forEach((studentData: AttendanceData) => {
            const studentName: string = studentData.n;
            if (!dataByStudent[studentName]) {
                dataByStudent[studentName] = {};
            }
            dataByStudent[studentName][date] = studentData;
        });
    });

    return {
        dataByStudent,
        studentNames: Object.keys(dataByStudent),
        dates: Array.from(dates),
    };
};

const attendanceCommonListSlice = createSlice({
    name: "AttendanceCommonList",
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
            .addCase(fetchCommonAttendanceList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchCommonAttendanceList.fulfilled, (state, action: PayloadAction<{ data: TransformedData, count: number }>) => {
                state.status = 'succeeded';
                state.data = [action.payload.data];
                state.count = action.payload.count;

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchCommonAttendanceList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = attendanceCommonListSlice.actions;
export default attendanceCommonListSlice.reducer;