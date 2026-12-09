export interface AttendanceList {
    si: string;
    rn: string;
    ron: string;
    n: string;
    gn: string;
    gm: string;
    r: string;
    il: string;
    ip: string;
    id: string;
}

export interface AttendanceCommonList {
    i: string;
    n: string;
    ip: boolean;
    il: boolean;
    r: string
}

export interface AttendanceData {
    i: string;
    n: string;
    ip: boolean;
    il: boolean;
    r: string;
}

export interface TransformedData {
    dataByStudent: { [studentName: string]: { [date: string]: AttendanceData } };
    studentNames: string[];
    dates: string[];
}

export interface AttendanceListProps {
    session: any;
    classId: string;
    divisionId: string;
    date: string;
    className: string;
    divisionName: string;
    handleApplyFilter?: () => void;
}

export interface AttendanceCommonListProps {
    session: any;
    classId: string;
    divisionId: string;
    fromDate: string;
    toDate: string;
    selectedMonth: string;
    className: string;
    divisionName: string;
}

export interface AttendanceFormProps {
    studentId: string;
    session: any;
    handleChangeTab: any;
    isCountFirst?: boolean;
    handleFirst?: any;
}

