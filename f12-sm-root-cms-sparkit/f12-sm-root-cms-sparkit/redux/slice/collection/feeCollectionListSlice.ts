import { InitialListStateType } from "@/interface/common/initialStateType";
import { CollectionList } from "@/interface/collection/collection";
import ListSearchFeeCollection from "@/network/api/authenticated/collection/ListSearchFeeCollection";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    feeCollectionStoreList: InitialListStateType;
};

export const fetchFeeCollectionList = createAsyncThunk('data/fetchFeeCollectionList', async (args: {
    session: any, orgId: string, academicId: string,
    classId: string,
    divisionId: string,
    studentId: string,
    studentIds: string
}, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.feeCollectionStoreList;

    try {
        let data;
        const { session, orgId, academicId, classId, divisionId, studentId, studentIds } = args;
        const api = new ListSearchFeeCollection();
        api.input(20, page, search, orgId, academicId, classId, divisionId, studentId, studentIds);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: CollectionList) => ({
                id: row.i,
                feeCategory: row.fc,
                subFeeCategoryId: row.sfci,
                subFeeCategory: row.sfc,
                feeTypes: row.ft,
                feeTypeCount: row.fdc,
                fineAmount: row?.fi,
                isCompleted: row.ic,
                amount: row.a,
                amountToBePaid: row.pa,
                dueAmount: row.da,
                actualAmount: row.aa,
                isPaid: row?.ip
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


const feeCollectionListSlice = createSlice({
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
            .addCase(fetchFeeCollectionList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchFeeCollectionList.fulfilled, (state, action: PayloadAction<{ data: CollectionList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchFeeCollectionList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = feeCollectionListSlice.actions;
export default feeCollectionListSlice.reducer;