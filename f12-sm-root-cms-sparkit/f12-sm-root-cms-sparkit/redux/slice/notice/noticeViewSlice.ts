import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetNotice from "@/network/api/authenticated/notice/GetNotice";
import { NoticeView } from "@/interface/notice/notice";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchNoticeView = createAsyncThunk('data/fetchNoticeView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetNotice(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: NoticeView = {
                id: resData?.i,
                message: resData?.m,
                severity: resData?.p,
                status: resData?.ia,
                isPublic: resData?.is,
                createdBy: resData?.cb,
                createDate: resData?.d
            }
            return { data: [data], id };
        } else {
            // toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        // toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const noticeViewSlice = createSlice({
    name: "noticeView",
    initialState,
    reducers: {
        resetView: (state) => {
            state.data = [];
            state.status = 'idle';
            state.id = '';
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNoticeView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchNoticeView.fulfilled, (state, action: PayloadAction<{ data: NoticeView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchNoticeView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = noticeViewSlice.actions;
export default noticeViewSlice.reducer;