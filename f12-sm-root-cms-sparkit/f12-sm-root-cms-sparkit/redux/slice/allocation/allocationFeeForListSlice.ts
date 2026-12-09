import { InitialListStateType } from "@/interface/common/initialStateType";
import ListSearchAllocation from "@/network/api/authenticated/allocation/ListSearchAllocation";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchAllocationFeeFor from "@/network/api/authenticated/allocation/ListSearchAllocationFeeFor";

type RootState = {
    allocationFeeForStoreList: InitialListStateType;
};

export const fetchAllocationFeeForList = createAsyncThunk('data/fetchAllocationFeeForList', async (args: { session: any, orgId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.allocationFeeForStoreList;

    try {
        let data;
        const { session, orgId } = args;

        const api = new ListSearchAllocationFeeFor();
        api.input(20, page, search, orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: string) => ({
                row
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


const allocationFeeForListSlice = createSlice({
    name: "AllocationFeeForList",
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
            .addCase(fetchAllocationFeeForList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAllocationFeeForList.fulfilled, (state, action: PayloadAction<{ data: any[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAllocationFeeForList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = allocationFeeForListSlice.actions;
export default allocationFeeForListSlice.reducer;