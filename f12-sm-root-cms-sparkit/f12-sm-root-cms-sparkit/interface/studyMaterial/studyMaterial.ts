export interface StudyMaterialList {
    i: string;
    t: string;
    de: string;
    a: any;
    s: string;
    d: string;
    cb: string;
    ia: boolean;
}

export interface StudyMaterialView {
    id: string;
    title: string;
    description: string;
    status: boolean;
    attachment: any;
    createdDate: string;
    createdBy: string;
    subject: string;
}

export interface StudyMaterialListProps {
    orgId: string;
    classId: string;
    divisionId: string;
    session: any;
}

export interface StudyMaterialFormProps {
    orgId: string;
    studyMaterialId: string;
    session: any;
    classId: string,
    divisionId: string,
    handleClose: () => void;
    handleLoadApi: () => void;
}

