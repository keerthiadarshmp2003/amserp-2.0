export interface SchoolList {
    i: string,
    d: string,
    n: string,
    s: string,
    r: string,
}

export interface SchoolView {
    id: string,
    description: string,
    name: string,
    status: string,
    regNo: string,
    regDate: string,
    facebook: string,
    instagram: string,
    website: string,
    orgImageUrl: string,
    link: string,
    module: string,
    shortCode: string,
    type: string,
    address1: string,
    street: string,
    country: string,
    state: string,
    city: string,
    pin: string,
    createdBy: string,
    createdDate: string,
    lastUpdatedDate: string,
    phone: string,
    desigination: any;

}

export interface SchoolProps {
    session: string,
}

export interface SchoolViewProps {
    session: any;
    handleLoadlist: () => void;
    handleLoadView: (id: string) => void;
}

export interface SchoolFormProps {
    schoolId: string;
    data: any;
    session: any;
    handleLoadlist: () => void;
    handleLoadView: (id: string) => void;
    handleClose: () => void;
}

export interface ModuleProps {
    selectedModules: any;
    setSelectedModules: any;
    linkedModuleList: any;
    handleClose: () => void;
}
