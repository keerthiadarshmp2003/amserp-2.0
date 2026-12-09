import AttendanceList from "@/components/Attendance/AttendanceList";
import EnquiryList from "@/components/Enquiry/EnquiryList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Enquiry() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <EnquiryList orgId={orgId} session={session} />;
}

export default withAuth(Enquiry, true);
