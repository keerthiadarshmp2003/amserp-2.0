import ClassReport from "@/components/Report/Class/ClassReport";
import ConsolidatedReport from "@/components/Report/Consolidated/ConsolidatedReport";
import FeePaidReport from "@/components/Report/FeePaid/FeePaidReport";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <FeePaidReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
