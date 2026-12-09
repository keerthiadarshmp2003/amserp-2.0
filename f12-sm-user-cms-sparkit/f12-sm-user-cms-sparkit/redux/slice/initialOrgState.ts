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


