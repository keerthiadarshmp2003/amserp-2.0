import { InitialListStateType } from "@/interface/common/initialStateType";
import ListSearchSetting from "@/network/api/authenticated/settings/ListSearchSetting";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    settingStoreList: InitialListStateType;
};

export const fetchSettingList = createAsyncThunk('data/fetchSettingList', async (args: { session: any, orgId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.settingStoreList;

    try {
        let data;
        const { session, orgId } = args;
        const api = new ListSearchSetting(orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: any) => ({
                id: row.i,
                key: row.k,
                value: row.v,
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


const settingListSlice = createSlice({
    name: "SettingList",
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
            .addCase(fetchSettingList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSettingList.fulfilled, (state, action: PayloadAction<{ data: any[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchSettingList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = settingListSlice.actions;
export default settingListSlice.reducer;