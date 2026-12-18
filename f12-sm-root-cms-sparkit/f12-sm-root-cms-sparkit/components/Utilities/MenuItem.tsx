import {
  AddCard,
  Apps,
  Badge,
  CancelPresentationRounded,
  Category,
  ChecklistRtl,
  ContentCut,
  CreditCardOff,
  CreditScore,
  Dashboard,
  Diversity1,
  DomainAdd,
  EditCalendar,
  Equalizer,
  EscalatorWarning,
  EventAvailable,
  FamilyRestroom,
  FileCopy,
  Group,
  Groups,
  HowToRegRounded,
  Lan,
  MeetingRoom,
  Moving,
  Payment,
  Person,
  PlaylistAdd,
  ReceiptLongOutlined,
  RoomPreferences,
  School,
  Settings,
  SettingsAccessibility,
  Shuffle,
  Subject,
  Summarize,
  SystemUpdateAlt,
  UploadFile,
} from "@mui/icons-material";
import GroupsIcon from "@mui/icons-material/Groups";

export const MenuItem = [
  { icon: Dashboard, text: "Dashboard", url: "/" },
  { icon: Person, text: "Profile", url: "/profile" },
  {
    icon: SettingsAccessibility,
    text: "Member",
    multiMenu: [
      { icon: GroupsIcon, text: "Staff", url: "/staff" },
      { icon: Diversity1, text: "Teacher", url: "/teacher" },
      { icon: FamilyRestroom, text: "Guardian", url: "/guardian" },
    ],
  },

  {
    icon: EditCalendar,
    text: "Academic",
    multiMenu: [
      { icon: EventAvailable, text: "Academic Year", url: "/academic" },
      { icon: Subject, text: "Subject", url: "/subject" },
      { icon: MeetingRoom, text: "Class", url: "/class" },
      { icon: Moving, text: "Promotion", url: "/promotion" },
      { icon: Shuffle, text: "Shuffle", url: "/shuffle" },
    ],
  },
  {
    icon: EscalatorWarning,
    text: "Student",
    multiMenu: [
      { icon: FamilyRestroom, text: "Students", url: "/student" },
      { icon: ChecklistRtl, text: "Attendance", url: "/attendance" },
      { icon: UploadFile, text: "Onboarding", url: "/onboarding" },
    ],
  },
  {
    icon: Payment,
    text: "Fee",
    multiMenu: [
      { icon: Category, text: "Category", url: "/fee/category" },
      { icon: CreditCardOff, text: "Fine", url: "/fee/fine" },
      { icon: Lan, text: "Allocation", url: "/fee/allocation" },
      { icon: Apps, text: "Collection", url: "/fee/collection" },
      { icon: PlaylistAdd, text: "Paid Details", url: "/fee/paid" },
      { icon: CreditScore, text: "Quick Payment", url: "/fee/quick" },
      { icon: Summarize, text: "Report", url: "/fee/report" },
      {
        icon: ContentCut,
        text: "Feewaiver Category",
        url: "/fee/feewaivercategory",
      },
      {
        icon: ContentCut,
        text: "Feewaiver",
        url: "/fee/feewaiver",
      },
    ],
  },
  {
    icon: Equalizer,
    text: "Report",
    multiMenu: [
      { icon: Badge, text: "Employee", url: "/report/employee" },
      { icon: Groups, text: "Class", url: "/report/class" },
      { icon: Groups, text: "Division", url: "/report/division" },
      { icon: ReceiptLongOutlined, text: "Fee Waiver", url: "/report/fee-waiver" },
      { icon: AddCard, text: "Fee Due", url: "/report/fee-due" },
      { icon: DomainAdd, text: "School Due", url: "/report/school-due" },
      { icon: CancelPresentationRounded, text: "Class Due", url: "/report/class-due" },
      { icon: HowToRegRounded, text: "Fee Paid", url: "/report/fee-paid" },
    ],
  },
  {
    icon: Settings,
    text: "Setting",
    multiMenu: [
      { icon: Category, text: "Category", url: "/student/category" },
      { icon: Category, text: "House", url: "/student/house" },
      { icon: Category, text: "Religion", url: "/student/religion" },
      { icon: Category, text: "Caste", url: "/student/caste" },
    ],
  },
];

export const AdminMenuItem = [
  { icon: Dashboard, text: "Dashboard", url: "/" },
  { icon: School, text: "Schools", url: "/school" },
  { icon: Badge, text: "Role & Privileges", url: "/role-management" },
  { icon: SystemUpdateAlt, text: "System Updates", url: "/system-updates" },
  ...MenuItem.slice(1),
];

export const TeacherMenuItem = [
  { icon: Dashboard, text: "Dashboard", url: "/" },
  { icon: RoomPreferences, text: "Divisions", url: "/division" },
  { icon: FileCopy, text: "Libraries", url: "/library" },
  { icon: Person, text: "Profile", url: "/profile" },
];

export const GuardianMenuItem = [
  { icon: Dashboard, text: "Guardian Portal", url: "/" },
];
