export interface QuickPaymentList {
    i: string;
    rn: string;
    a: string;
    s: string;
    f: string;
    cd: string;
    ta: string;
}

export interface QuickPaymentPaidList {
    i: string;
    ft: string;
    sfc: string;
    f: string;
    a: string;
    pd: string;
    d: string;
    ch: string;
    n: string;
    m: string;
    dd: string;
}

export interface QuickPaymentView {
    id: string;
    name: string;
    code: string;
    status: string;
    createdDate: string;
}

export interface QuickPaymentReportView {
    studentData: string;
    academicName: string;
    feeList: any;
    paidAmount: string;
    fineAmount: string
    className: string;
    division: string;
}

export interface QuickPaymentListProps {
    orgId: string;
    session: any;
    academicId: string;
    classId: string;
    divisionId: string;
    studentId: string;
    studentIds: string;
}

export interface QuickPaymentProps {
    orgId: string;
    session: any;
    feeTypeId: string;
    subCategoryId: string;
    classId?: string | any;
    getQuickPaymentList: () => void;
}

export interface FeePaidFormProps {
    studentId: string;
    selectedStatement: any;
    session: string;
    orgId: string;
    setSelectedStatement: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface QuickPaymentFormProps {
    orgId: string;
    quickPaymentId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

