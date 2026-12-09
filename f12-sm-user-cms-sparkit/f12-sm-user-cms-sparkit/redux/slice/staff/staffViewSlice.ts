import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetStaff from "@/network/api/authenticated/staff/GetStaff";
import { StaffView } from "@/interface/staff/staff";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchStaffView = createAsyncThunk('data/fetchStaffView', async (args: { session: any, userId: string, id: string }) => {
    try {
        let resData;
        const { session, userId, id } = args;
        const api = new GetStaff(userId, id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: StaffView = {
                id: resData.i,
                uniqueId: resData.ui,
                userId: resData.uid,
                user: resData.u,
                name: resData.n,
                image: resData.im,
                role: resData.r,
                hasNotifications: resData.hn,
                isactive: resData.ia,
                firstname: resData.fn,
                lastname: resData.ln,
                dateofbirth: resData.dob,
                gender: resData.g,
                createdby: resData.cb,
                cresteddate: resData.cd,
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


const staffViewSlice = createSlice({
    name: "staffView",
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
            .addCase(fetchStaffView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStaffView.fulfilled, (state, action: PayloadAction<{ data: StaffView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchStaffView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = staffViewSlice.actions;
export default staffViewSlice.reducer;