import { InitialListStateType } from "@/interface/common/initialStateType";
import { QuickPaymentList } from "@/interface/quickpayment/quickpayment";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListSearchQuickPayment from "@/network/api/authenticated/quickpayment/ListSearchQuickPayment";
import ListQuickPaymentReport from "@/network/api/authenticated/quickpayment/ListQuickPaymentReport";


type RootState = {
    quickPaymentReportStoreList: InitialListStateType;
};

export const fetchQuickPaymentReportList = createAsyncThunk('data/fetchQuickPaymentReportList', async (args: { session: any, orgId: string, classId: string, divisionId: string, subCategoryId: string, feeTypeId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.quickPaymentReportStoreList;
    try {
        let data;
        const { session, orgId, classId, divisionId, subCategoryId, feeTypeId } = args;
        const api = new ListQuickPaymentReport();
        api.input(20, page, search, orgId, feeTypeId, subCategoryId, classId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: QuickPaymentList) => ({
                id: row.i,
                admissionNo: row.rn,
                amount: row.a,
                studentName: row.s,
                fine: row.f,
                totalAmount: row.ta,
                createDate: row.cd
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


const quickPaymentListSlice = createSlice({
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
            .addCase(fetchQuickPaymentReportList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchQuickPaymentReportList.fulfilled, (state, action: PayloadAction<{ data: QuickPaymentList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchQuickPaymentReportList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = quickPaymentListSlice.actions;
export default quickPaymentListSlice.reducer;