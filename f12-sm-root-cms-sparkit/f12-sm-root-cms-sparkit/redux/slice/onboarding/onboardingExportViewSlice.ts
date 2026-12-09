import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import { OnboardingView } from "@/interface/onboarding/onboarding";
import GetOnboardingExport from "@/network/api/authenticated/onboarding/GetOnboardingExport";
import { exportJsonToExcel } from "@/lib/excelExport";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchOnboardingExportView = createAsyncThunk('data/fetchOnboardingExportView', async (args: { session: any, classId: string, divisionId: string, studentId: string, studentFields: string, className: string, divisionName: string }) => {
    const currentDateTimeIST = new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false
    });
    const formattedDateTime = currentDateTimeIST.replace(/\//g, '-').replace(',', '').replace(/ /, '_');
    try {
        let resData;
        const id = "";
        const { session, classId, divisionId, studentId, studentFields, className, divisionName } = args;
        const api = new GetOnboardingExport();
        api.input(20, 0, studentId, classId, divisionId, studentFields)
        let res = await api.fetch(session);
        resData = res.data
        const selectedFields = res.meta.fields.map((field: any) => field.trim());
        const mappedData = resData.map((item: any) => {
            const mappedItem: any = {};
            selectedFields.forEach((field: any) => {
                mappedItem[field] = item[field];
            });
            return mappedItem;
        });
        if (res.success) {
            const data: any = {
                data: mappedData,
            }

            await exportJsonToExcel(
                mappedData || [],
                `${className}-${divisionName}-students-${formattedDateTime}.xlsx`
            );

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


const onboardingExportViewSlice = createSlice({
    name: "onboardingExportView",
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
            .addCase(fetchOnboardingExportView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchOnboardingExportView.fulfilled, (state, action: PayloadAction<{ data: OnboardingView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchOnboardingExportView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = onboardingExportViewSlice.actions;
export default onboardingExportViewSlice.reducer;