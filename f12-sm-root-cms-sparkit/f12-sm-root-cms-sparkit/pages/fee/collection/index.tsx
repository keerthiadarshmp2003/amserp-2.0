import CollectionBoard from "@/components/Payment/Collection/CollectionBoard";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Collection() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <CollectionBoard orgId={orgId} session={session} />;
}

export default withAuth(Collection, true);
