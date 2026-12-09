import { PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { InitialViewState } from "../../../interface/common/initialStateType";
import GetStudent from "@/network/api/authenticated/student/GetStudent";
import { StudentView } from "@/interface/student/student";

const initialState: InitialViewState = {
    data: {} as any,
    status: 'idle',
    error: null,
    id: "",
}

export const fetchStudentView = createAsyncThunk('data/fetchStudentView', async (args: { session: any, id: string, type: string }) => {
    try {
        let resData;
        const { session, id, type } = args;
        const api = new GetStudent(id);
        api.input(type)
        let res = await api.fetch(session);
        resData = res.data
        if (res.success) {
            const data: StudentView = {
                id: resData?.i,
                uniqueId: resData?.ui,
                registerNo: resData?.rn,
                joiningDate: resData?.jd,
                course: resData?.c,
                courseName: resData?.cn,
                batchName: resData?.dn,
                batch: resData?.b,
                firstName: resData?.fn,
                middleName: resData?.mn,
                lastName: resData?.ln,
                dob: resData?.dob,
                gender: resData?.g,
                bloodGroup: resData?.bg,
                birthPlace: resData?.bp,
                nationality: resData?.nl,
                rollNo: resData?.rl,
                motherTougue: resData?.mt,
                feeWaiverCategory: resData?.fwc,
                feeWaiverCategoryId: resData?.fwci,
                religion: resData?.rg,
                caste: resData?.ct,
                house: resData?.sh,
                religionId: resData?.rgi,
                casteId: resData?.cti,
                houseId: resData?.shi,
                studentCategory: resData?.ca,
                studentCategoryId: resData?.cai,
                aadhaarNo: resData?.sad,
                studentAadharNumber: resData?.sad,
                birthCertificate: resData?.bc,
                healthCertificate: resData?.hc,
                migrationCertificate: resData?.mc,
                casteCertificate: resData?.cc,
                transferCertificate: resData?.tc,
                affidavit: resData?.af,
                presentAddress: resData?.pa,
                markList: resData?.ml,
                permanentAddress: resData?.pma,
                city: resData?.cy,
                pinCode: resData?.p,
                country: resData?.cn,
                state: resData?.st,
                phoneNumber: resData?.pn,
                mobileNumber: resData?.m,
                email: resData?.e,
                guardianName: resData?.gn,
                guardianRelation: resData?.gr,
                guardianEducation: resData?.ge,
                guardianOccupation: resData?.go,
                guardianIncome: resData?.gi,
                guardianAddress: resData?.ga,
                guardianCity: resData?.gc,
                guardianCountry: resData?.gcn,
                guardianState: resData?.gs,
                guardianPhoneNumber: resData?.gp,
                guardianMobileNumber: resData?.gm,
                guardianEmail: resData?.gem,
                parentsFatherName: resData?.pfn,
                parentsFatherMobileNumber: resData?.pfm,
                parentsFatherOccupation: resData?.pfj,
                parentsMotherName: resData?.pmn,
                parentsMotherMobileNumber: resData?.pmm,
                parentsMotherOccupation: resData?.pmj,
                heathDetailsComplexion: resData?.hdc,
                healthWeight: resData?.hw,
                healthHeight: resData?.hh,
                heathMarkOfIdentity: resData?.hm,
                healthClinicHistory: resData?.hch,
                healthAllergicHistory: resData?.hah,
                healthEmergencyNumber: resData?.hen,
                healthEmergencyContact: resData?.hec,
                previousSchoolName: resData?.psn,
                previousSchoolAddress: resData?.psa,
                previousQualification: resData?.pq,
                previousMarkList: resData?.mld,
                previousBirthCertificate: resData?.bcd,
                previousTransferCertificate: resData?.tcd,
                previousCasteCertificate: resData?.ccd,
                previousMigrationCertificate: resData?.mcd,
                previousAffidavit: resData?.ad,
                count: resData?.icc,
                image: resData?.im,
                pendingHomeWork: resData?.phc,
                pendingClassWork: resData?.pcc,
                sibiling: resData?.sib,
                settings: resData?.od,
                isPermanentAddress: resData?.is,
                isWithdraw: resData?.iw,
                withdrawBy: resData?.wb,
                withdrawDate: resData?.wd,
                withdrawNote: resData?.wn,
                withdrawDocument: resData?.wdoc,
                dueAmount: resData?.due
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


const studentViewSlice = createSlice({
    name: "studentView",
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
            .addCase(fetchStudentView.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStudentView.fulfilled, (state, action: PayloadAction<{ data: StudentView[], id: string }>) => {
                state.status = 'succeeded',
                    state.data = action.payload.data[0];
                state.id = action.payload.id;
            })
            .addCase(fetchStudentView.rejected, (state, action: PayloadAction<any>) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
})

export const { resetView } = studentViewSlice.actions;
export default studentViewSlice.reducer;