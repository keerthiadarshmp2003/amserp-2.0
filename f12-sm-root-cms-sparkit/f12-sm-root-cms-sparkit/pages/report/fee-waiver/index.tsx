import DivisonReport from "@/components/Report/Division/DivisonReport";
import FeeWaiverReport from "@/components/Report/FeeWaiver/FeeWaiverReport";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <FeeWaiverReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
