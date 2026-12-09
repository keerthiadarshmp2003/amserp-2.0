import { InitialListStateType } from "@/interface/common/initialStateType";
import { FineList } from "@/interface/fine/fine";
import ListSearchFine from "@/network/api/authenticated/fine/ListSearchFine";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchFineReport from "@/network/api/authenticated/fine/ListSearchFineReport";


type RootState = {
    fineReportStoreList: InitialListStateType;
};

export const fetchFineReportList = createAsyncThunk('data/fetchFineReportList', async (args: { session: any, orgId: string, categoryId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.fineReportStoreList;

    try {
        let data;
        const { session, orgId, categoryId } = args;

        const api = new ListSearchFineReport();
        api.input(20, page, search, orgId, categoryId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: FineList) => ({
                id: row?.i,
                name: row?.n,
                feeCategory: row?.fc,
                type: row?.ai,
                fineAmount: row?.fa,
                fineType: row?.ft,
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


const fineListSlice = createSlice({
    name: "FineList",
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
            .addCase(fetchFineReportList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchFineReportList.fulfilled, (state, action: PayloadAction<{ data: FineList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchFineReportList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = fineListSlice.actions;
export default fineListSlice.reducer;