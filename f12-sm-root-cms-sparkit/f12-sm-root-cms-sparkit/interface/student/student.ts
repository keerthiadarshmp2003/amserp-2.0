export interface StudentList {
    i: string;
    a: string;
    n: string;
    c: string;
    d: string;
    g: string;
    gp: string;
    sd: string;
    ed: string;
    ic: string;
}

export interface StudentView {
    id?: string;
    uniqueId: string;
    registerNo: string;
    regNo?: string;
    joiningDate: string;
    course: string;
    class?: string;
    division?: string;
    courseName: string;
    affidavit?: boolean,
    batchName: string;
    batch: string;
    firstName: string;
    middleName: string;
    lastName: string;
    dob: string;
    gender: string;
    bloodGroup: string;
    birthPlace: string;
    nationality: string;
    rollNo: string;
    motherTougue: string;
    feeWaiverCategory: string;
    religion: string;
    caste: string;
    house: string;
    religionId: string,
    casteId: string,
    houseId: string,
    studentCategory: string;
    aadhaarNo: string;
    migrationCertificate: string;
    casteCertificate: string;
    transferCertificate: string;
    markList: string;
    studentAadharNumber?: string;
    birthCertificate?: string;
    healthCertificate?: string;
    presentAddress?: string;
    permanentAddress?: string;
    city?: string;
    pinCode?: string;
    country?: string;
    state?: string;
    phoneNumber?: string;
    phone?: string;
    mobileNumber?: string;
    email?: string;
    guardianName?: string;
    guardianRelation?: string;
    guardianEducation?: string;
    guardianOccupation?: string;
    guardianIncome?: string;
    guardianAddress?: string;
    guardianCity?: string;
    guardianCountry?: string;
    guardianState?: string;
    guardianPhoneNumber?: string;
    guardianMobileNumber?: string;
    guardianEmail?: string;
    parentsFatherName?: string;
    parentsFatherMobileNumber?: string;
    parentsFatherOccupation?: string;
    parentsMotherName?: string;
    parentsMotherMobileNumber?: string;
    parentsMotherOccupation?: string;
    heathDetailsComplexion?: string;
    healthWeight?: string;
    healthHeight?: string;
    heathMarkOfIdentity?: string;
    healthClinicHistory?: string;
    healthAllergicHistory?: string;
    healthEmergencyNumber?: string;
    healthEmergencyContact?: string;
    previousSchoolName?: string;
    previousSchoolAddress?: string;
    previousQualification?: string;
    previousMarkList?: string;
    previousBirthCertificate?: string;
    previousTransferCertificate?: string;
    previousCasteCertificate?: string;
    previousMigrationCertificate?: string;
    previousAffidavit?: string;
    count?: string;
    image?: string;
    pendingHomeWork?: string;
    pendingClassWork?: string;
    sibiling?: string;
    settings?: string;
    feeWaiverCategoryId?: string;
    studentCategoryId?: string,
    isPermanentAddress?: boolean,
    isWithdraw?: string,
    withdrawBy?: string,
    withdrawDate?: string,
    withdrawNote?: string,
    withdrawDocument?: string,
    dueAmount?: string;
}

export interface StudentImportData {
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
    mobileNumber: string;
    error: any;
    isError: boolean
}

export interface StudentListProps {
    orgId: string;
    session: any;
}

export interface AttributesTypeProps {
    orgId: string;
    session: any;
    type: AttributesType;
}

export enum AttributesType {
    CATEGORY = "CATEGORY",
    HOUSE = "HOUSE",
    RELIGION = "RELIGION",
    CASTE = "CASTE",
}

export interface StudentFormProps {
    studentId?: string | any;
    importId?: string | any;
    studentDetails?: StudentImportData;
    session: any;
    orgId?: string | any;
    handleChangeTab: any;
    isCountFirst?: boolean;
    handleFirst?: any;
}

export interface StudentDivisionListProps {
    session: any;
    orgId: string;
    classId?: string;
    divisionId: string;
    isTeacher?: boolean;
}
