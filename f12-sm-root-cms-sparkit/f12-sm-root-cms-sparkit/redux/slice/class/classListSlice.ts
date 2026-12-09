import { InitialListStateType } from "@/interface/common/initialStateType";
import { ClassList } from "@/interface/class/class";
import ListSearchClass from "@/network/api/authenticated/class/ListSearchClass";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
    classStoreList: InitialListStateType;
};

export const fetchClassList = createAsyncThunk('data/fetchClassList', async (args: { session: any, orgId: string, academicId: string | any, limit?: number | any, isWithout?: boolean | any }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.classStoreList;

    try {
        let data;
        const { session, orgId, academicId, limit, isWithout } = args;

        const api = new ListSearchClass();
        api.input(limit, page, search, orgId, academicId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: ClassList) => ({
                id: row?.i,
                classCode: row?.c,
                className: row?.n,
                attendanceType: row?.at,
                minAttendance: row?.ma,
                syllabus: row?.s,
                startYear: row?.sd,
                endYear: row?.ed,
                status: row?.ia,
            }));
            return { data, count, orgId, academicId, isWithout }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})

const classListSlice = createSlice({
    name: "ClassList",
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
            .addCase(fetchClassList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchClassList.fulfilled, (state, action: PayloadAction<{ data: ClassList[], count: number, orgId: string, academicId: string, isWithout: boolean | any }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId
                if (!action.payload.isWithout) {
                    state.data = action.payload.data;
                } else {
                    state.dataWithoutacademicId = action.payload.data;
                }

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchClassList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = classListSlice.actions;
export default classListSlice.reducer;