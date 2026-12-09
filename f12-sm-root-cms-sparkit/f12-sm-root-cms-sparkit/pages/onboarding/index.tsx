import OnBoarding from "@/components/OnBoarding/OnBoarding";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function OnBoard() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <OnBoarding orgId={orgId} session={session} />;
}

export default withAuth(OnBoard, true);
