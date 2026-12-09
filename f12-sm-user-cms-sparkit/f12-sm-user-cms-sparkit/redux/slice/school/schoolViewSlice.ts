import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { SchoolView } from "../../../interface/school/school";
import { toast } from "react-toastify";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetSchool from "../../../network/api/authenticated/school/GetSchool";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchSchoolView = createAsyncThunk('data/fetchSchoolView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetSchool(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: SchoolView = {
                id: resData.i,
                description: resData.d,
                name: resData.n,
                status: resData.s,
                regNo: resData.rn,
                regDate: resData.rd,
                facebook: resData.f,
                instagram: resData.i,
                website: resData.w,
                orgImageUrl: resData.im,
                link: resData.l,
                module: resData.m,
                shortCode: resData.sc,
                type: resData.ty,
                address1: resData.address1,
                street: resData.street,
                country: resData.co,
                state: resData.st,
                city: resData.c,
                pin: resData.p,
                createdBy: resData.cb,
                createdDate: resData.cd,
                phone: resData.phone,
                desigination: resData.desigination,
                lastUpdatedDate: resData.lup,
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

const schoolViewSlice = createSlice({
    name: "schoolView",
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
            .addCase(fetchSchoolView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchSchoolView.fulfilled, (state, action: PayloadAction<{ data: SchoolView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchSchoolView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = schoolViewSlice.actions;
export default schoolViewSlice.reducer;