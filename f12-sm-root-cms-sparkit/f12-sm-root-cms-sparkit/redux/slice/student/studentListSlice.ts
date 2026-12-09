import { InitialListStateType } from "@/interface/common/initialStateType";
import { StudentList } from "@/interface/student/student";
import ListSearchStudent from "@/network/api/authenticated/student/ListSearchStudent";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    studentStoreList: InitialListStateType;
};

export const fetchStudentList = createAsyncThunk('data/fetchStudentList', async (args: {
    session: any, orgId: string, classId: string | any, divisionId: string, guardianId: string, limit: number | any, isMain: boolean, academicId?: string | any, isAlphaBet?: boolean | any; isWithdraw?: boolean | any;
    order?: number | any;
    gender?: string | any;
}, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.studentStoreList;

    try {
        let data;
        const { session, orgId, classId, divisionId, guardianId, academicId, limit, isMain, isAlphaBet, order, gender, isWithdraw } = args;
        const api = new ListSearchStudent();
        api.input(limit, page, search, orgId, classId, divisionId, guardianId, academicId, isAlphaBet, order, gender, isWithdraw);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: StudentList) => ({
                id: row?.i,
                admission: row?.a,
                name: row?.n,
                class: row?.c,
                batch: row?.d,
                guardian: row?.g,
                guardianPhoneNumber: row?.gp,
                isCompleted: row?.ic,
                endYear: row?.ed,
                startYear: row?.sd,
            }));
            return { data, count, orgId, isMain }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const studentListSlice = createSlice({
    name: "StudentList",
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
            .addCase(fetchStudentList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStudentList.fulfilled, (state, action: PayloadAction<{ data: StudentList[], count: number, orgId: string, isMain: boolean }>) => {
                state.status = 'succeeded',
                    state.orgId = action.payload.orgId

                if (action.payload.isMain) {
                    state.data = action.payload.data;
                    state.count = action.payload.count;
                } else {
                    state.newStudentData = action.payload.data;
                    state.newStudentCount = action.payload.count;
                }

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchStudentList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = studentListSlice.actions;
export default studentListSlice.reducer;