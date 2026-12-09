export interface ClassList {
    i: string;
    c: string;
    n: string;
    at: string;
    ma: string;
    s: string;
    ed: string;
    sd: string;
    ia: boolean;
}

export interface ClassView {
    id: string,
    academicId: string,
    className: string,
    classCode: string,
    attendenceType: string,
    minAttendence: string,
    totalWorkingDays: string,
    syllabusName: string,
    description: string,
    status: boolean,
    syllabusImgUrl: any,
}

export interface ClassListProps {
    orgId: string;
    session: any;
}

export interface ClassViewProps {
    orgId: string;
    session: any;
    classId: string;
}

export interface ClassFormProps {
    orgId: string;
    classId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface BatchTeacherProps {
    classId: string,
    orgId: string,
    teacherId: string,
    batchId: string,
    linkedTeacherList: any,
    handleClose: () => void;
    handleLoadApi: () => void;
    session: string,
}

