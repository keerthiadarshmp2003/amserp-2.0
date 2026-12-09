import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetAlbum from "@/network/api/authenticated/album/GetAlbum";
import { AlbumListImage, AlbumView } from "@/interface/album/album";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchAlbumView = createAsyncThunk('data/fetchAlbumView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetAlbum(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: AlbumView = {
                id: resData?.i,
                title: resData?.t,
                images: resData.a.map((image: AlbumListImage) => ({
                    original: image.fu,
                    thumbnail: image.fu,
                })),
                status: resData?.ia,
                isPublic: resData?.is,
                createdDate: resData?.d,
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


const albumViewSlice = createSlice({
    name: "albumView",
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
            .addCase(fetchAlbumView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchAlbumView.fulfilled, (state, action: PayloadAction<{ data: AlbumView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchAlbumView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = albumViewSlice.actions;
export default albumViewSlice.reducer;