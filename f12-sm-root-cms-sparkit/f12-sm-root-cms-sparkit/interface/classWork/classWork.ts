export interface ClassWorkList {
    i: string;
    t: string;
    s: string;
    a: any;
    d: string;
    ic?: boolean;
    cb: string;
    ia: boolean;
}

export interface ClassWorkView {
    id: string;
    title: string;
    description: string;
    status: boolean;
    subject: string;
    students: any;
    attachment: boolean;
    createdDate: string;
    createdBy: string;
    isCompleted?: boolean;
}

export interface ClassWorkListProps {
    orgId: string;
    classId?: string | any;
    studentId?: string | any;
    divisionId: string;
    session: any;
}

export interface ClassWorkStudentProps {
    classId: string;
    orgId: string;
    divisionId: string;
    handleClose: () => void;
    session: any;
    selectedStudents: any;
    setSelectedStudents: any
    linkedStudentList: any;
}

export interface ClassWorkFormProps {
    orgId: string;
    classWorkId: string;
    session: any;
    classId: string,
    divisionId: string,
    handleClose: () => void;
    handleLoadApi: () => void;
}

