export interface NoticeList {
    i: string;
    m: string;
    p: string;
    d: string;
    cb: string;
    ia: boolean;
}

export interface NoticeView {
    id: string;
    message: string;
    severity: string;
    status: boolean;
    isPublic: boolean;
    createDate: string;
    createdBy: string
}

export interface NoticeListProps {
    orgId: string;
    classId: string;
    divisionId: string;
    session: any;
}

export interface NoticeFormProps {
    orgId: string;
    noticeId: string;
    session: any;
    classId: string,
    divisionId: string,
    handleClose: () => void;
    handleLoadApi: () => void;
}

