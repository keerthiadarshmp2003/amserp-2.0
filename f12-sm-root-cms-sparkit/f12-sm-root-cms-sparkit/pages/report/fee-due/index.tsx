import ReportPayment from "@/components/Payment/Report/ReportPayment";
import FeeDueReport from "@/components/Report/FeeDueReports/FeeDueReports";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <FeeDueReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
