import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialListStateType } from "../../../interface/common/initialStateType";
import GetDesgination from "../../../network/api/authenticated/school/GetDesgination";


const initialState: InitialListStateType = {
    data: [],
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    search: "",
    page: 1,
    orgId: ""
}


export const fetchDesignationList = createAsyncThunk('data/fetchDesignationList', async (args: { session: any }) => {
    try {
        let data;
        const { session } = args;
        const api = new GetDesgination();
        let res = await api.fetch(session);
        if (res.success) {
            data = res.data;
            return data;
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const designationListSlice = createSlice({
    name: "designationList",
    initialState,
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
            .addCase(fetchDesignationList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchDesignationList.fulfilled, (state, action: PayloadAction<any>) => {
                state.status = 'succeeded',
                    state.data = action.payload;
            })
            .addCase(fetchDesignationList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export default designationListSlice.reducer;