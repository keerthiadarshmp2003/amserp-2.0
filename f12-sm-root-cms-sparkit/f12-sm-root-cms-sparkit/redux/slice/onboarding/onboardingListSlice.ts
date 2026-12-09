import { InitialListStateType } from "@/interface/common/initialStateType";
import { OnBoardingList } from "@/interface/onboarding/onboarding";
import ListOnBoarding from "@/network/api/authenticated/onboarding/ListOnBoarding";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    onBoardingStoreList: InitialListStateType;
};

export const fetchOnBoardingList = createAsyncThunk('data/fetchOnBoardingList', async (args: { session: any, orgId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page } = state.onBoardingStoreList;

    try {
        let data;
        const { session, orgId } = args;
        const api = new ListOnBoarding();
        api.input(20, page)
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: OnBoardingList) => ({
                id: row.i,
                title: row.t,
                refernce: row.r,
                totalCount: row.tc,
                importedCount: row.ic,
                createdDate: row.cd,
                createdBy: row.cb,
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


const onBoardingListSlice = createSlice({
    name: "onBoardingList",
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
            .addCase(fetchOnBoardingList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchOnBoardingList.fulfilled, (state, action: PayloadAction<{ data: OnBoardingList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchOnBoardingList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = onBoardingListSlice.actions;
export default onBoardingListSlice.reducer;