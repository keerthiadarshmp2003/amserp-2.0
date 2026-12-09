import { InitialListStateType } from "@/interface/common/initialStateType";
import { HomeWorkList } from "@/interface/homeWork/homeWork";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchStudentHomeWork from "@/network/api/authenticated/homeWork/ListSearchStudentHomeWork";


type RootState = {
    homeWorkStoreList: InitialListStateType;
};

export const fetchHomeStudentWorkList = createAsyncThunk('data/fetchHomeStudentWorkList', async (args: { session: any, orgId: string, studentId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.homeWorkStoreList;

    try {
        let data;
        const { session, orgId, studentId, divisionId } = args;

        const api = new ListSearchStudentHomeWork();
        api.input(20, page, orgId, studentId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: HomeWorkList) => ({
                id: row.i,
                title: row.t,
                subject: row.s,
                dueDate: row.dd,
                attachment: row.a,
                createdDate: row.d,
                isCompleted: row.ic,
                createdBy: row.cb,
                status: row.ia,
            }));
            return { data, count, orgId }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})

const homeWorkStudentListSlice = createSlice({
    name: "HomeStudentWorkList",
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
            .addCase(fetchHomeStudentWorkList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchHomeStudentWorkList.fulfilled, (state, action: PayloadAction<{ data: HomeWorkList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchHomeStudentWorkList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = homeWorkStudentListSlice.actions;
export default homeWorkStudentListSlice.reducer;