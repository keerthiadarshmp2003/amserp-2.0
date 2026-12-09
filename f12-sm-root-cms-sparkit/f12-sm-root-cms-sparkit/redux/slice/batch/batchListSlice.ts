import { InitialListStateType } from "@/interface/common/initialStateType";
import { BatchList } from "@/interface/batch/batch";
import ListSearchBatch from "@/network/api/authenticated/batch/ListSearchBatch";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
    batchStoreList: InitialListStateType;
};

export const fetchBatchList = createAsyncThunk('data/fetchBatchList', async (args: { session: any, orgId: string, classId: string, isMain: boolean, isNewClass: boolean }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.batchStoreList;

    try {
        let data;
        const { session, orgId, classId, isMain, isNewClass } = args;

        const api = new ListSearchBatch(isMain);
        api.input(20, page, search, orgId, classId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: BatchList) => ({
                id: row?.i,
                name: row?.n,
                className: row?.cn,
                classTeacherName: row?.ct,
                startDate: row?.sd,
                endDate: row?.ed,
                maxNoStudents: row?.mns,
                status: row?.ia,
            }));
            return { data, count, orgId, isNewClass }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})

const batchListSlice = createSlice({
    name: "BatchList",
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
            .addCase(fetchBatchList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchBatchList.fulfilled, (state, action: PayloadAction<{ data: BatchList[], count: number, orgId: string, isNewClass: boolean }>) => {
                state.status = 'succeeded',
                    state.count = action.payload.count;
                state.orgId = action.payload.orgId

                if (action.payload.isNewClass) {
                    state.newDivisionData = action.payload.data;
                } else {
                    state.data = action.payload.data;

                }

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchBatchList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = batchListSlice.actions;
export default batchListSlice.reducer;