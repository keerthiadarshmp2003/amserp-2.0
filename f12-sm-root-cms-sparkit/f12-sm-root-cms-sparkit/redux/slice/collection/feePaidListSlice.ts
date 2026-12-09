import { InitialListStateType } from "@/interface/common/initialStateType";
import { CollectionList, CollectionPaidList } from "@/interface/collection/collection";
import ListSearchFeeCollection from "@/network/api/authenticated/collection/ListSearchFeeCollection";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchFeePaid from "@/network/api/authenticated/collection/ListSearchFeePaid";


type RootState = {
    feePaidStoreList: InitialListStateType;
};

export const fetchFeePaidList = createAsyncThunk('data/fetchFeePaidList', async (args: { session: any, orgId: string, studentId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.feePaidStoreList;

    try {
        let data;
        const { session, orgId, studentId } = args;
        const api = new ListSearchFeePaid();
        api.input(20, page, search, orgId, studentId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: CollectionPaidList) => ({
                id: row.i,
                type: row.ft,
                subFeeCategory: row.sfc,
                fine: row.f,
                amount: row.a,
                feeType: row.dd,
                paidDate: row.pd,
                discount: row.d,
                cheque: row.ch,
                remark: row.n,
                paymentMethod: row.m,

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


const feePaidListSlice = createSlice({
    name: "FeeCollectionList",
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
            .addCase(fetchFeePaidList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchFeePaidList.fulfilled, (state, action: PayloadAction<{ data: CollectionList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchFeePaidList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = feePaidListSlice.actions;
export default feePaidListSlice.reducer;