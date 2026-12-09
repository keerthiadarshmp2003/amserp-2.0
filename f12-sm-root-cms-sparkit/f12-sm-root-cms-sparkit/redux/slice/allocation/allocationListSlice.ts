import { InitialListStateType } from "@/interface/common/initialStateType";
import { AllocationList } from "@/interface/allocation/allocation";
import ListSearchAllocation from "@/network/api/authenticated/allocation/ListSearchAllocation";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";

type RootState = {
    allocationStoreList: InitialListStateType;
};

export const fetchAllocationList = createAsyncThunk('data/fetchAllocationList', async (args: { session: any, orgId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.allocationStoreList;

    try {
        let data;
        const { session, orgId } = args;

        const api = new ListSearchAllocation();
        api.input(20, page, search, orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: AllocationList) => ({
                id: row.i,
                feeCategory: row.fc,
                feeSubcategory: row.sfc,
                feeFor: row.ff,
                class: row.c,
                division: row.d,
                student: row.s,
                amount: row.a,
                createdDate: row.cd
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


const allocationListSlice = createSlice({
    name: "AllocationList",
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
            .addCase(fetchAllocationList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAllocationList.fulfilled, (state, action: PayloadAction<{ data: AllocationList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAllocationList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = allocationListSlice.actions;
export default allocationListSlice.reducer;