import OnBoarding from "@/components/OnBoarding/OnBoarding";
import PromotionList from "@/components/Promotion/PromotionList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Promotion() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <PromotionList orgId={orgId} session={session} />;
}

export default withAuth(Promotion, true);
