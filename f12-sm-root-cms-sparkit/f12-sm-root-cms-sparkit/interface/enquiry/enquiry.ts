export interface EnquiryList {
    i: string;
    n: string;
    c: string;
    cd: string;
    ia: boolean;
}

export interface Item {
    id: string;
    title: string;
    priority: number;
    chat: number;
    attachment: number;
    assignees: string[];
}

export interface EnquiryListProps {
    enquiry: any;
    status: string;
    rowsPerPage: number;
    count: number;
    search: string;
    page: number;
    getEnquiryList: () => void;
    openEnquiry: (id: string) => void;
    openEnquiryDetails: (id: string) => void;
    deleteEnquiry: (id: string) => void;
}

export interface EnquiryView {
    id: string;
    name: string;
    code: string;
    status: string;
    createdDate: string;
}

export interface EnquiryFormProps {
    orgId: string;
    enquiryId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

