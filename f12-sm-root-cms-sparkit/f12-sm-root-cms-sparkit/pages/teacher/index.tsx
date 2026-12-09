import RemoteTeacher from "@/components/RemoteService/RemoteTeacher";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Teacher() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <RemoteTeacher orgId={orgId} session={session} />;
}

export default withAuth(Teacher, true);
