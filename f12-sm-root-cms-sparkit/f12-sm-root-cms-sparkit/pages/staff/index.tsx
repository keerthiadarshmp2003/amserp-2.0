import RemoteStaff from "@/components/RemoteService/RemoteStaff";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Staff() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <RemoteStaff orgId={orgId} session={session} />;
}

export default withAuth(Staff, true);
