import BatchList from "@/components/Class/Batch/BatchList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Division() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return (
    <BatchList classId={""} isMain={true} orgId={orgId} session={session} />
  );
}

export default withAuth(Division, true);
