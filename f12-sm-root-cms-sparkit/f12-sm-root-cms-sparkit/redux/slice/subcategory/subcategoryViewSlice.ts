import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetSubCategory from "@/network/api/authenticated/subcategory/GetSubCategory";
import { SubCategoryView } from "@/interface/subcategory/subcategory";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchSubCategoryView = createAsyncThunk('data/fetchSubCategoryView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetSubCategory(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: SubCategoryView = {
                id: resData?.i,
                name: resData?.n,
                amount: resData?.a,
                feeType: resData?.ft,
                dates: resData?.da,
                createdDate: resData?.cd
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


const subcategoryViewSlice = createSlice({
    name: "subcategoryView",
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
            .addCase(fetchSubCategoryView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSubCategoryView.fulfilled, (state, action: PayloadAction<{ data: SubCategoryView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchSubCategoryView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = subcategoryViewSlice.actions;
export default subcategoryViewSlice.reducer;