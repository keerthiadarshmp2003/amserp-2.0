import { InitialListStateType } from "@/interface/common/initialStateType";
import { LibraryList } from "@/interface/library/library";
import ListSearchLibrary from "@/network/api/authenticated/library/ListSearchLibrary";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    libraryStoreList: InitialListStateType;
};

export const fetchLibraryList = createAsyncThunk('data/fetchLibraryList', async (args: { session: any, orgId: string, fileType: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.libraryStoreList;

    try {
        let data;
        const { session, orgId, fileType } = args;

        const api = new ListSearchLibrary();
        api.input(21, page, search, orgId, fileType);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: LibraryList) => ({
                id: row.i,
                fileName: row.fn,
                fileUrl: row.fu,
                createdDate: row.cd,
                title: row.t,
                documentType: row.it,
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


const libraryListSlice = createSlice({
    name: "LibraryList",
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
            .addCase(fetchLibraryList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchLibraryList.fulfilled, (state, action: PayloadAction<{ data: LibraryList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchLibraryList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = libraryListSlice.actions;
export default libraryListSlice.reducer;