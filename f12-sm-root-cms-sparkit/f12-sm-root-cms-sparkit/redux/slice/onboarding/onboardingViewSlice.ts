import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetOnboarding from "@/network/api/authenticated/onboarding/GetOnboarding";
import { OnboardingView } from "@/interface/onboarding/onboarding";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchOnboardingView = createAsyncThunk('data/fetchOnboardingView', async (args: { session: any, id: string }) => {
    try {
        let resData;
        const { session, id } = args;
        const api = new GetOnboarding(id);
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: OnboardingView = {
                id: resData?.i,
                refernce: resData?.r,
                title: resData?.t,
                code: resData?.c,
                totalCount: resData?.tc,
                importedCount: resData?.ic,
                createdDate: resData?.cd,
                createdBy: resData?.cb,
                status: resData?.s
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


const onboardingViewSlice = createSlice({
    name: "onboardingView",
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
            .addCase(fetchOnboardingView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchOnboardingView.fulfilled, (state, action: PayloadAction<{ data: OnboardingView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchOnboardingView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = onboardingViewSlice.actions;
export default onboardingViewSlice.reducer;