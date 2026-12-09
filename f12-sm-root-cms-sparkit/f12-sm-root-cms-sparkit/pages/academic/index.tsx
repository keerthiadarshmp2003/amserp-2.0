import AcademicList from "@/components/Academic/AcademicList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Academic() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <AcademicList orgId={orgId} session={session} />;
}

export default withAuth(Academic, true);
