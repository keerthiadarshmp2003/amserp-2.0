import { InitialListStateType } from "../../interface/common/initialStateType";

export const initialOrgState: InitialListStateType = {
    data: [],
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    orgId: "",
    search: "",
    page: 1,
}

export const initialAttendanceState: InitialListStateType = {
    data: [],
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    orgId: "",
    search: "",
    page: 1,
    isAdded: false,
}

export const initialStudentState: InitialListStateType = {
    data: [],
    newStudentData: [],
    newStudentCount: 0,
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    orgId: "",
    search: "",
    page: 1,
}

export const initialClassState: InitialListStateType = {
    data: [],
    dataWithoutacademicId: [],
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    orgId: "",
    search: "",
    page: 1,
}


export const initialDivisionState: InitialListStateType = {
    data: [],
    newDivisionData: [],
    isChange: false,
    status: 'idle',
    error: null,
    count: 0,
    orgId: "",
    search: "",
    page: 1,
}



