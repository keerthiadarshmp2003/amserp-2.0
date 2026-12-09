export interface SubjectList {
    i: string;
    n: string;
    c: string;
    cd: string;
    ia: boolean;
}

export interface SubjectView {
    id: string,
    name: string,
    code: string,
    status: string,
    createdDate: string,
}

export interface SubjectListProps {
    orgId: string;
    session: any;
}

export interface SubjectFormProps {
    orgId: string;
    subjectId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

