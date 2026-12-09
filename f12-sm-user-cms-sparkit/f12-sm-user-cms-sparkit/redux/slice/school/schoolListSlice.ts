import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { SchoolList } from "../../../interface/school/school";
import ListSearchOrganisation from "../../../network/api/authenticated/school/ListSearchSchool";
import { toast } from "react-toastify";
import { InitialListStateType } from "../../../interface/common/initialStateType";

type RootState = {
    schoolStoreList: InitialListStateType;
};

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

export const fetchSchoolList = createAsyncThunk('data/fetchSchoolList', async (args: { session: any }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.schoolStoreList;

    try {
        let data;
        const { session } = args;

        const api = new ListSearchOrganisation();
        api.input(20, page, search, "");
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: SchoolList) => ({
                id: row.i,
                description: row.d,
                name: row.n,
                status: row.s,
                regNo: row.r,
            }
            ));
            return { data, count }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const schoolListSlice = createSlice({
    name: "schoolList",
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
            .addCase(fetchSchoolList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSchoolList.fulfilled, (state, action: PayloadAction<{ data: SchoolList[], count: number }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data;
                state.count = action.payload.count;

                const isPageOrSearchChanged = initialState.page !== state.page || initialState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchSchoolList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = schoolListSlice.actions;
export default schoolListSlice.reducer;