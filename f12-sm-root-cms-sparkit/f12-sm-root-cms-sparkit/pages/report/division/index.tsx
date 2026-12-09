import DivisonReport from "@/components/Report/Division/DivisonReport";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <DivisonReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
