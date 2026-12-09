// slice types

import { SchoolList } from "../school/school";
import { StaffList } from "../staff/staff";


export interface InitialListStateType {
  data: StaffList[] | SchoolList[];
  isChange: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  count: number | 0;
  search: string | "";
  page: number | 0;
  orgId: string;
}



export interface InitialViewState {
  data: any;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  id: string | "";
}

