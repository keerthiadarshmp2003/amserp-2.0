
export interface GurdianView {
    id: string,
    user: string,
    name: string,
    image: string,
    role: string,
    hasNotifications: string,
    isactive: boolean,
    firstname: string,
    lastname: string,
    dateofbirth: string,
    gender: string,
    createdby: string,
    cresteddate: string,
}

export interface GurdianListProps {
    orgId: string;
    session: any,
    studentList?: any;
    fetchStudentList?: any;
    changestudentpage?: any;
    count?: number | any,
    page?: number | any,
}

export interface GurdianFormProps {
    orgId: string;
    gurdianId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface FetchStudentListParams {
    session: any;
    orgId: string;
    classId?: string;
    divisionId: string;
    gurdianId?: string;
};
