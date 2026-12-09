import { InitialListStateType } from "@/interface/common/initialStateType";
import ListSearchSocial from "@/network/api/authenticated/other/social/ListSearchSocial";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    socialStoreList: InitialListStateType;
};

export interface SocialList {
    i: string;
    n: string;
    g?: string;
    cd: string;
}

export const fetchSocialList = createAsyncThunk('data/fetchSocialList', async (args: { session: any, orgId: string, type: string, limit: number }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.socialStoreList;

    try {
        let data;
        const { session, orgId, type, limit } = args;

        const api = new ListSearchSocial(type);
        api.input(limit, page, search, orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: SocialList) => ({
                id: row.i,
                name: row.n,
                group: row?.g,
                createdDate: row.cd,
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


const socialListSlice = createSlice({
    name: "SocialList",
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
            .addCase(fetchSocialList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSocialList.fulfilled, (state, action: PayloadAction<{ data: SocialList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchSocialList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = socialListSlice.actions;
export default socialListSlice.reducer;