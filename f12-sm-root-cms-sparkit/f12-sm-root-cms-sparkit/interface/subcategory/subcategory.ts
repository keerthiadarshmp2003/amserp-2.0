export interface SubCategoryList {
    i: string,
    n: string,
    fc: string,
    ft: string,
    a: string,
    cd: string,
}

export interface SubCategoryView {
    id: string,
    name: string,
    amount: string,
    feeType: string,
    dates: any,
    createdDate: string
}

export interface SubCategoryImportData {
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
    feeWaiverSubCategory: string;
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
    subcategory: string;
    rollNo: string;
    house: string;
    aadhar: string;
    isImported: boolean;
    qualification: string;
    schoolAddress: string;
    schoolName: string;
    id: string;
}

export interface SubCategoryListProps {
    orgId: string;
    session: any;
    categoryId: string;
}

export interface SubCategoryFormProps {
    orgId: string;
    subcategoryId: string;
    categoryId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface SubCategoryViewProps {
    orgId: string;
    subcategoryId: string;
    session: any;
}
