export interface StaffList {
    i: string;
    ui: string;
    n: string;
    m: string;
    r: string;
    s: string;
}

export interface StaffView {
    id: string,
    uniqueId: string,
    userId: string,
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

export interface StaffViewProps {
    deleteStaff: (id: string) => void;
    session: any;
    handleApi: (userId: string, id: string) => void;
    studentList?: any;
    count?: number;
    page?: number;
    changepage?: any;
};


export interface StaffListProps {
    orgId: string;
    session: any;
}

export interface StaffFormProps {
    orgId: string;
    staffId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

