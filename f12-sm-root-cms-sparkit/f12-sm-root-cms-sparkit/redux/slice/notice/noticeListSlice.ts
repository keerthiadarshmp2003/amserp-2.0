import { InitialListStateType } from "@/interface/common/initialStateType";
import { NoticeList } from "@/interface/notice/notice";
import ListSearchNotice from "@/network/api/authenticated/notice/ListSearchNotice";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    noticeStoreList: InitialListStateType;
};

export const fetchNoticeList = createAsyncThunk('data/fetchNoticeList', async (args: { session: any, orgId: string, classId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.noticeStoreList;

    try {
        let data;
        const { session, orgId, classId, divisionId } = args;

        const api = new ListSearchNotice();
        api.input(20, page, orgId, classId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: NoticeList) => ({
                id: row.i,
                message: row.m,
                createdBy: row.cb,
                createdDate: row.d,
                severity: row.p,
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


const noticeListSlice = createSlice({
    name: "NoticeList",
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
            .addCase(fetchNoticeList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchNoticeList.fulfilled, (state, action: PayloadAction<{ data: NoticeList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchNoticeList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = noticeListSlice.actions;
export default noticeListSlice.reducer;