import BatchView from "@/components/Class/Batch/BatchView";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Batch() {
  const { data: session }: any = useSession();
  const router = useRouter();
  const orgId: any = session?.orgId;
  const batchId: any = router?.query?.batchId;
  const classId: any = router?.query?.classId;

  if (!batchId || !classId) {
    return <div>Loading...</div>;
  }

  return (
    <BatchView
      orgId={orgId}
      batchId={batchId}
      session={session}
      classId={classId}
    />
  );
}

export default withAuth(Batch, true);
