import ReportPayment from "@/components/Payment/Report/ReportPayment";
import EmployeeReport from "@/components/Report/Employee/EmployeeReport";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <EmployeeReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
