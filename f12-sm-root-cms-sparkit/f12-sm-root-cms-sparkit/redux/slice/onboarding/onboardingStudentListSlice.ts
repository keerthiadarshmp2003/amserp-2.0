import { InitialListStateType } from "@/interface/common/initialStateType";
import { OnBoardingList, OnBoardingStudentList } from "@/interface/onboarding/onboarding";
import ListOnBoarding from "@/network/api/authenticated/onboarding/ListOnBoarding";
import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { initialOrgState } from "../initialOrgState";
import ListOnBoardingStudents from "@/network/api/authenticated/onboarding/ListOnBoardingStudents";
import { StudentImportData, StudentView } from "@/interface/student/student";


type RootState = {
    onBoardingStudentStoreList: InitialListStateType;
};

export const fetchOnBoardingStudentList = createAsyncThunk('data/fetchOnBoardingStudentList', async (args: { session: any, orgId: string, fileId: string, isImported: boolean }, { getState }) => {
    const state = getState() as RootState;

    try {

        let data;
        const { session, orgId, fileId, isImported } = args;
        const api = new ListOnBoardingStudents(fileId);
        api.input(isImported)
        let res = await api.fetch(session);
        if (res.success) {
            const count = res.meta.totalItems
            data = res.data.map((row: StudentImportData) => ({
                id: row?.id,
                regNo: row?.regNo,
                joiningDate: row?.joiningDate,
                firstName: row?.firstName,
                middleName: row?.middleName,
                lastName: row?.firstName,
                dob: row?.dob,
                class: row?.class,
                division: row?.division,
                gender: row?.gender,
                blood: row?.blood,
                birthplace: row?.birthplace,
                nationality: row?.nationality,
                mothertongue: row?.mothertongue,
                feeWaiverCategory: row?.feeWaiverCategory,
                presentAddress: row?.presentAddress,
                city: row?.city,
                state: row?.state,
                pincode: row?.pincode,
                country: row?.country,
                phone: row?.phone,
                guardianName: row?.guardianName,
                parentPhoneNumber: row?.parentPhoneNumber,
                guardianAddress: row?.guardianAddress,
                guardianCity: row?.guardianCity,
                guardianState: row?.guardianState,
                guardianCountry: row?.guardianCountry,
                guardianEmail: row?.guardianEmail,
                email: row?.email,
                guardianMobile: row?.guardianMobile,
                relation: row?.relation,
                education: row?.education,
                occupation: row?.occupation,
                income: row?.income,
                fatherName: row?.fatherName,
                fatherMobile: row?.fatherMobile,
                fatherJob: row?.fatherJob,
                motherName: row?.motherName,
                motherMobile: row?.motherMobile,
                motherJob: row?.motherJob,
                weight: row?.weight,
                height: row?.height,
                complexion: row?.complexion,
                identificationMark: row?.identificationMark,
                clinicalHistory: row?.clinicalHistory,
                allergicHistory: row?.allergicHistory,
                emerContactName: row?.emerContactName,
                emerContactNumber: row?.emerContactNumber,
                house: row?.house,
                aadhar: row?.aadhar,
                isImported: row?.isImported,
                qualification: row?.qualification,
                schoolAddress: row?.schoolAddress,
                schoolName: row?.schoolName,
                rollNo: row?.rollNo,
                religion: row?.religion,
                caste: row?.caste,
                mobile: row?.mobile,
                error: row?.error,
                isError: row?.isError,
            }));

            return { data, count, orgId }
        } else {
            toast.error(res.meta.message)
            throw new Error('Failed to fetch data');
        }
    } catch (error) {
        console.log(error)
        toast.error("Something went wrong!")
        throw Error('Failed to fetch data');
    }
})


const onBoardingStudentListSlice = createSlice({
    name: "onBoardingStudentList",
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
            .addCase(fetchOnBoardingStudentList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchOnBoardingStudentList.fulfilled, (state, action: PayloadAction<{ data: OnBoardingList[], count: number, orgId: string }>) => {
                state.status = 'succeeded';
                state.data = action.payload.data;
                state.count = action.payload.count;
                state.orgId = action.payload.orgId

                const isPageOrSearchChanged = initialOrgState.page !== state.page || initialOrgState.search !== state.search;
                state.isChange = isPageOrSearchChanged;

            })
            .addCase(fetchOnBoardingStudentList.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { changepage, searchforlist, changecount } = onBoardingStudentListSlice.actions;
export default onBoardingStudentListSlice.reducer;