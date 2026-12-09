// slice types

import { AcademicList } from "../academic/academic";
import { AttendanceList, TransformedData } from "../attendance/attendance";
import { BatchList } from "../batch/batch";
import { ClassList } from "../class/class";
import { AlbumList } from "../album/album";
import { NoticeList } from "../notice/notice";
import { StaffList } from "../staff/staff";
import { StudentList } from "../student/student";
import { SubjectList } from "../subject/subject";
import { StudyMaterialList } from "../studyMaterial/studyMaterial";
import { HomeWorkList } from "../homeWork/homeWork";
import { ClassWorkList } from "../classWork/classWork";
import { LibraryList } from "../library/library";
import { OnBoardingList } from "../onboarding/onboarding";
import { CategoryList } from "../category/category";
import { SubCategoryList } from "../subcategory/subcategory";
import { AllocationList } from "../allocation/allocation";
import { CollectionList } from "../collection/collection";
import { QuickPaymentList } from "../quickpayment/quickpayment";
import { SocialList } from "@/redux/slice/other/socialListSlice";
import { FeewaiverList } from "../feewaiver/feewaiver";
import { FineList } from "../fine/fine";
import { CourseFeeReport, DivisionFeeReport } from "../feeReport/feeReport";

export interface InitialListStateType {
  data: StaffList[]
  | AcademicList[]
  | ClassList[]
  | BatchList[]
  | SubjectList[]
  | StudentList[]
  | AttendanceList[]
  | TransformedData[]
  | NoticeList[]
  | AlbumList[]
  | StudyMaterialList[]
  | HomeWorkList[]
  | ClassWorkList[]
  | LibraryList[]
  | OnBoardingList[]
  | CategoryList[]
  | SubCategoryList[]
  | AllocationList[]
  | CollectionList[]
  | QuickPaymentList[]
  | SocialList[]
  | FineList[]
  | DivisionFeeReport[]
  | CourseFeeReport[]
  | FeewaiverList[];
  isChange: boolean;
  dataWithoutacademicId?: ClassList[];
  newDivisionData?: BatchList[];
  newStudentData?: StudentList[];
  newStudentCount?: number | 0;
  academicId?: string;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  count: number | 0;
  search: string | "";
  page: number | 0;
  orgId: string;
  isAdded?: boolean;
  classId?: string;
  divisionId?: string;
}

export interface InitialViewState {
  data: any;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  id: string | "";
}
