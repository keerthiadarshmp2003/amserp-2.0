import ShuffleList from "@/components/Shuffle/ShuffleList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Shuffle() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <ShuffleList orgId={orgId} session={session} />;
}

export default withAuth(Shuffle, true);
