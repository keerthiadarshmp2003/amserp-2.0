import { InitialListStateType } from "@/interface/common/initialStateType";
import { StaffList } from "@/interface/staff/staff";
import ListSearchStaff from "@/network/api/authenticated/staff/ListSearchStaff";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    staffStoreList: InitialListStateType;
};

export const fetchStaffList = createAsyncThunk('data/fetchStaffList', async (args: { session: any, orgId: string, role: string, t: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.staffStoreList;

    try {
        let data;
        const { session, orgId, role, t } = args;

        const api = new ListSearchStaff();
        api.input(20, page, search, "", orgId, role, t);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: StaffList) => ({
                id: row.i,
                userId: row.ui,
                name: row.n,
                mobile: row.m,
                role: row.r,
                status: row.s,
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


const staffListSlice = createSlice({
    name: "StaffList",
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
            .addCase(fetchStaffList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStaffList.fulfilled, (state, action: PayloadAction<{ data: StaffList[], count: number, orgId: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchStaffList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = staffListSlice.actions;
export default staffListSlice.reducer;