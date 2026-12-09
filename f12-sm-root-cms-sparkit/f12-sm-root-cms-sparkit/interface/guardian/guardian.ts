
export interface GuardianView {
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

export interface GuardianListProps {
    orgId: string;
    session: any;
}

export interface GuardianFormProps {
    orgId: string;
    guardianId: string;
    handleClose: () => void;
    handleLoadApi: () => void;
}

