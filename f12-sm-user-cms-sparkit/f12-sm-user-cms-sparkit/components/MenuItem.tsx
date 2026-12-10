import {
  Dashboard,
  Diversity1,
  FamilyRestroom,
  School,
  Stairs,
} from "@mui/icons-material";
import GroupsIcon from "@mui/icons-material/Groups";

export const MenuItem = [
  { icon: Dashboard, text: "Dashboard", url: "/" },
  { icon: GroupsIcon, text: "Staffs", url: "/staff" },
  { icon: Diversity1, text: "Teachers", url: "/teacher" },
  { icon: FamilyRestroom, text: "Gurdians", url: "/gurdian" },
  { icon: Stairs, text: "Role", url: "/role-management" },
];

export const AdminMenuItem = [
  ...MenuItem,
  { icon: School, text: "Schools", url: "/school" },
];

export const RestrictedMenuItem = [
  { icon: Dashboard, text: "Portal Home", url: "/" },
];
