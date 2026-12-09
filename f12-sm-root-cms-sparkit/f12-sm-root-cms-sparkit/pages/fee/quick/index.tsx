import QuickPayment from "@/components/Payment/QuickPayment/QuickPayment";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Quick() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <QuickPayment orgId={orgId} session={session} />;
}

export default withAuth(Quick, true);
