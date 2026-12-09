import { InitialListStateType } from "@/interface/common/initialStateType";
import { AlbumList, AlbumListImage } from "@/interface/album/album";
import ListSearchAlbum from "@/network/api/authenticated/album/ListSearchAlbum";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";


type RootState = {
    albumStoreList: InitialListStateType;
};

export const fetchAlbumList = createAsyncThunk('data/fetchAlbumList', async (args: { session: any, orgId: string, classId: string, divisionId: string }, { getState }) => {
    const state = getState() as RootState;
    const { page, search } = state.albumStoreList;

    try {
        let data;
        const { session, orgId, classId, divisionId } = args;

        const api = new ListSearchAlbum();
        api.input(20, page, orgId, classId, divisionId);
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: AlbumList) => ({
                id: row.i,
                title: row.t,
                createdDate: row.d,
                createdBy: row.cb,
                images: row.a.map((image: AlbumListImage) => ({
                    id: image.i,
                    url: image.fu,
                    isLocked: image.il,
                    fileName: image.fn,
                    fileType: image.ft
                })),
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

const albumListSlice = createSlice({
    name: "AlbumList",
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
            .addCase(fetchAlbumList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAlbumList.fulfilled, (state, action: PayloadAction<{ data: AlbumList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchAlbumList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = albumListSlice.actions;
export default albumListSlice.reducer;