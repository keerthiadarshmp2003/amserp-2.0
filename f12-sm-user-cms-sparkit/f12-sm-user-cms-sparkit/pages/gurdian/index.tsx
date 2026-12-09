import GurdianList from "@/components/Gurdian/GurdianList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Gurdian() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  return <GurdianList session={session} orgId={orgId} />;
}

export default withAuth(Gurdian, true);
