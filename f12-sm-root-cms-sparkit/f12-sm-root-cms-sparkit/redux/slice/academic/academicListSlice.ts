import { InitialListStateType } from "@/interface/common/initialStateType";
import { AcademicList } from "@/interface/academic/academic";
import ListSearchAcademic from "@/network/api/authenticated/academic/ListSearchAcademic";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    academicStoreList: InitialListStateType;
};

export const fetchAcademicList = createAsyncThunk('data/fetchAcademicList', async (args: { session: any, orgId: string, role: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.academicStoreList;

    try {
        let data;
        const { session, orgId, role } = args;

        const api = new ListSearchAcademic();
        api.input(20, page, search, orgId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: AcademicList) => ({
                id: row.i,
                startYear: row.sy,
                startMonth: row.sm,
                endYear: row.ey,
                endMonth: row.em,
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


const academicListSlice = createSlice({
    name: "AcademicList",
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
            .addCase(fetchAcademicList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAcademicList.fulfilled, (state, action: PayloadAction<{ data: AcademicList[], count: number, orgId: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAcademicList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = academicListSlice.actions;
export default academicListSlice.reducer;