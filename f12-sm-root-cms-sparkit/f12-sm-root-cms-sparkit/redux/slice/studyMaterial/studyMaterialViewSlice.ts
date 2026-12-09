import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetStudyMaterial from "@/network/api/authenticated/studyMaterials/GetStudyMaterial";
import { StudyMaterialView } from "@/interface/studyMaterial/studyMaterial";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchStudyMaterialView = createAsyncThunk('data/fetchStudyMaterialView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetStudyMaterial(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: StudyMaterialView = {
                id: resData?.i,
                title: resData?.t,
                description: resData?.d,
                subject: resData?.su,
                status: resData?.ia,
                attachment: resData?.a,
                createdDate: resData?.cd,
                createdBy: resData?.cb,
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


const studyMaterialViewSlice = createSlice({
    name: "studyMaterialView",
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
            .addCase(fetchStudyMaterialView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStudyMaterialView.fulfilled, (state, action: PayloadAction<{ data: StudyMaterialView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchStudyMaterialView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = studyMaterialViewSlice.actions;
export default studyMaterialViewSlice.reducer;