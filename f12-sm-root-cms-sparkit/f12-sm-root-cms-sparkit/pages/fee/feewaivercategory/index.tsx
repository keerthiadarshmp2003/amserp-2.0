import FeeWaiverList from "@/components/Payment/FeeWaiverCategory/FeeWaiverList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Subject() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <FeeWaiverList orgId={orgId} session={session} />;
}

export default withAuth(Subject, true);
