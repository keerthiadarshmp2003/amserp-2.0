export interface BatchList {
    i: string;
    n: string;
    cn: string;
    ct: string;
    sd: string;
    ed: string;
    mns: string;
    ia: boolean;
}

export interface BatchListKey {
    id: string,
    name: string,
    className: string,
    classTeacherName: string,
    startDate: string,
    endDate: string,
    maxNoStudents: string,
    status: boolean,
    students?: any;
}

export interface BatchView {
    id: string;
    name: string;
    className: string;
    startDate: string;
    endDate: string;
    maxNumberStudent: string;
    classTeacherName: string;
    classTeacherId: string;
    timetableImgUrl: string;
    status: boolean;
}

export interface LinkTeacherProps {
    openLinkTeacher: () => void;
    orgId: string;
    linkedTeacherList: any;
    getLinkedTeacherList: () => Promise<void>;
    session: any;
    subject: string;
}

export interface BatchViewProps {
    orgId: string;
    session: any;
    batchId: string;
    classId: string;
    isMain?: boolean;
}

export interface BatchListProps {
    orgId: string;
    classId?: string | any;
    isMain: boolean;
    session: any;
}

export interface BatchFormProps {
    orgId: string;
    batchId: string;
    session: any;
    classId: string;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface linkedTeacherSubjectList {
    i: string,
    n: string,
    ti: string,
    im: string,
    si: any,
    s: any,
}