export interface CategoryList {
    i: string,
    n: string,
    rnp: string,
    d: string,
    cd: string,
}

export interface CategoryView {
    id: string,
    name: string,
    receiptNumberPrefix: string,
    description: string,
    createdDate: string,
    group: string,
}

export interface CategoryImportData {
    regNo: number;
    joiningDate: number;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: number;
    class: number;
    division: string;
    gender: string;
    blood: string;
    birthplace: string;
    nationality: string;
    mothertongue: string;
    feeWaiverCategory: string;
    presentAddress: string;
    permanentAddress: string;
    religion: string;
    caste: string;
    city: string;
    state: string;
    pincode: number;
    country: string;
    phone: number;
    mobile: number;
    email: string;
    guardianName: string;
    parentPhoneNumber: number;
    guardianAddress: string;
    guardianCity: string;
    guardianState: string;
    guardianCountry: string;
    guardianEmail: string;
    guardianMobile: string;
    relation: string;
    education: string;
    occupation: string;
    income: number;
    fatherName: string;
    fatherMobile: number;
    fatherJob: string;
    motherName: string;
    motherMobile: number;
    motherJob: string;
    weight: number;
    height: number;
    complexion: string;
    identificationMark: string;
    clinicalHistory: string;
    allergicHistory: string;
    emerContactName: string;
    emerContactNumber: number;
    category: string;
    rollNo: string;
    house: string;
    aadhar: string;
    isImported: boolean;
    qualification: string;
    schoolAddress: string;
    schoolName: string;
    id: string;
}

export interface CategoryListProps {
    orgId: string;
    session: any;
}

export interface CategoryFormProps {
    orgId: string;
    categoryId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface CategoryViewProps {
    orgId: string;
    categoryId?: string | any;
    subcategoryId?: string;
    session: any;
}
