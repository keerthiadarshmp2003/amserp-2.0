import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudyMaterialList } from "@/interface/studyMaterial/studyMaterial";
import ListSearchStudyMaterial from "@/network/api/authenticated/studyMaterials/ListSearchStudyMaterial";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    studyMaterialStoreList: InitialListStateType;
};

export const fetchStudyMaterialList = createAsyncThunk('data/fetchStudyMaterialList', async (args: { session: any, orgId: string, classId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.studyMaterialStoreList;

    try {
        let data;
        const { session, orgId, classId, divisionId } = args;

        const api = new ListSearchStudyMaterial();
        api.input(20, page, orgId, classId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: StudyMaterialList) => ({
                id: row.i,
                title: row.t,
                description: row.de,
                subject: row.s,
                attachment: row.a,
                createdDate: row.d,
                createdBy: row.cb,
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

const studyMaterialListSlice = createSlice({
    name: "StudyMaterialList",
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
            .addCase(fetchStudyMaterialList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStudyMaterialList.fulfilled, (state, action: PayloadAction<{ data: StudyMaterialList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchStudyMaterialList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = studyMaterialListSlice.actions;
export default studyMaterialListSlice.reducer;