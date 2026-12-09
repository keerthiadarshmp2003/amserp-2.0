export interface HomeWorkList {
    i: string;
    t: string;
    s: string;
    a: any;
    dd: string;
    d: string;
    cb: string;
    ic?: boolean;
    ia: boolean;
}

export interface HomeWorkView {
    id: string;
    title: string;
    description: string;
    status: boolean;
    attachment: boolean;
    createdDate: string;
    createdBy: string;
    subject: string;
    dueDate: string;
    students: string;
    isCompleted?: boolean;
}

export interface HomeWorkListProps {
    orgId: string;
    classId?: string | any;
    studentId?: string | any;
    divisionId: string;
    session: any;
}

export interface HomeWorkStudentProps {
    classId: string;
    orgId: string;
    divisionId: string;
    handleClose: () => void;
    session: any;
    selectedStudents: any;
    setSelectedStudents: any
    linkedStudentList: any;
}

export interface HomeWorkFormProps {
    orgId: string;
    homeWorkId: string;
    session: any;
    classId: string,
    divisionId: string,
    handleClose: () => void;
    handleLoadApi: () => void;
}

