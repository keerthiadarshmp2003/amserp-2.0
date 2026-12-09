export interface AcademicList {
    i: string;
    sy: string;
    sm: string;
    ey: string;
    em: string;
    ia: boolean;
}

export interface AcademicView {
    id: string,
    name: string,
    startDate: string,
    endDate: string,
    startMonth: string,
    endMonth: string,
    status: boolean,
}

export interface AcademicListProps {
    orgId: string;
    session: any;
}

export interface AcademicFormProps {
    orgId: string;
    academicId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

