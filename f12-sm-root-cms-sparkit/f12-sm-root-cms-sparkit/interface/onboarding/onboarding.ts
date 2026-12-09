export interface OnBoardingList {
    i: string;
    t: string;
    r: string;
    tc: number;
    ic: number;
    cd: string;
    cb: string;
}

export interface OnboardingView {
    id: string;
    refernce: string;
    title: string;
    code: string;
    totalCount: string;
    importedCount: string;
    createdDate: string;
    createdBy: string;
    status: string;
}


export interface OnBoardingStudentList {
    regNo: string;
    joiningDate: string;
    firstName: string;
    dob: string;
    class: string;
    division: string;
    feeWaiverCategory: string;
    presentAddress: string;
    guardianName: string;
    guardianEmail: string;
    relation: string;
    aadhar: string;
}


export interface OnBoardingListProps {
    orgId: string;
    session: any;
}

export interface OnBoardingFormProps {
    session: any;
    handleClose: () => void;
}


export interface OnBoardingFileProps {
    orgId: string;
    fileId: string;
    session: any;
}
