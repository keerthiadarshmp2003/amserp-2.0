export interface AllocationList {
    i: string;
    fc: string;
    sfc: string;
    ff: string;
    c: string;
    d: string;
    s: string;
    a: string;
    cd: string;
}

export interface AllocationView {
    id: string,
    feeCategory: string,
    feeSubcategory: string,
    feeFor: string,
    class: string,
    division: string,
    student: string,
    amount: string,
    createdDate: string
}

export interface AllocationListProps {
    orgId: string;
    session: any;
}

export interface AllocationFormProps {
    orgId: string;
    allocationId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

