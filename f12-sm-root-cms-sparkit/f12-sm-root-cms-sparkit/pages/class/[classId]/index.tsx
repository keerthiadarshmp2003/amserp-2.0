import ClassView from "@/components/Class/ClassView";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Class() {
  const { data: session }: any = useSession();
  const router = useRouter();
  const orgId: any = session?.orgId;
  const classId: any = router?.query?.classId;

  if (!classId) {
    return <div>Loading...</div>;
  }

  return <ClassView orgId={orgId} classId={classId} session={session} />;
}

export default withAuth(Class, true);
