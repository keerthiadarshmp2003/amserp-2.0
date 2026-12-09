import AttendanceList from "@/components/Attendance/AttendanceList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Attendance() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <AttendanceList orgId={orgId} session={session} />;
}

export default withAuth(Attendance, true);
