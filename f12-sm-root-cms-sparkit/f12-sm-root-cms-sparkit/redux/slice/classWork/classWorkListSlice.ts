import { InitialListStateType } from "@/interface/common/initialStateType";
import { ClassWorkList } from "@/interface/classWork/classWork";
import ListSearchClassWork from "@/network/api/authenticated/classWork/ListSearchClassWork";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    classWorkStoreList: InitialListStateType;
};

export const fetchClassWorkList = createAsyncThunk('data/fetchClassWorkList', async (args: { session: any, orgId: string, classId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.classWorkStoreList;

    try {
        let data;
        const { session, orgId, classId, divisionId } = args;

        const api = new ListSearchClassWork();
        api.input(20, page, orgId, classId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: ClassWorkList) => ({
                id: row.i,
                title: row.t,
                subject: row.s,
                attachment: row.a,
                createdDate: row.d,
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

const classWorkListSlice = createSlice({
    name: "ClassWorkList",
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
            .addCase(fetchClassWorkList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchClassWorkList.fulfilled, (state, action: PayloadAction<{ data: ClassWorkList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchClassWorkList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = classWorkListSlice.actions;
export default classWorkListSlice.reducer;