import ClassList from "@/components/Class/ClassList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Class() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <ClassList orgId={orgId} session={session} />;
}

export default withAuth(Class, true);
