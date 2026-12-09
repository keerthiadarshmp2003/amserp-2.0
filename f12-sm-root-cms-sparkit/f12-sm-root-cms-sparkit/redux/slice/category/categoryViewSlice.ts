import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetCategory from "@/network/api/authenticated/category/GetCategory";
import { CategoryView } from "@/interface/category/category";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchCategoryView = createAsyncThunk('data/fetchCategoryView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetCategory(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: CategoryView = {
                id: resData?.i,
                name: resData?.n,
                receiptNumberPrefix: resData?.rnp,
                description: resData?.d,
                createdDate: resData?.cd,
                group: resData?.g,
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


const categoryViewSlice = createSlice({
    name: "categoryView",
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
            .addCase(fetchCategoryView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchCategoryView.fulfilled, (state, action: PayloadAction<{ data: CategoryView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchCategoryView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = categoryViewSlice.actions;
export default categoryViewSlice.reducer;