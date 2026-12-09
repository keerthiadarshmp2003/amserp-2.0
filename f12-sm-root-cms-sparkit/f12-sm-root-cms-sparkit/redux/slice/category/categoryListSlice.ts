import { InitialListStateType } from "@/interface/common/initialStateType";
import { CategoryList } from "@/interface/category/category";
import ListSearchCategory from "@/network/api/authenticated/category/ListSearchCategory";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    categoryStoreList: InitialListStateType;
};

export const fetchCategoryList = createAsyncThunk('data/fetchCategoryList', async (args: { session: any, orgId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.categoryStoreList;

    try {
        let data;
        const { session, orgId } = args;

        const api = new ListSearchCategory();

        api.input(20, page, search, orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: CategoryList) => ({
                id: row.i,
                name: row.n,
                receiptNumberPrefix: row.rnp,
                description: row.d,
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


const categoryListSlice = createSlice({
    name: "CategoryList",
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
            .addCase(fetchCategoryList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchCategoryList.fulfilled, (state, action: PayloadAction<{ data: CategoryList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchCategoryList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = categoryListSlice.actions;
export default categoryListSlice.reducer;