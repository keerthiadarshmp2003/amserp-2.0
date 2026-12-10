import React from "react";
import { useSession } from "next-auth/react";
import withAuth from "@/components/auth/withAuth";
import RemoteSchool from "@/components/RemoteService/RemoteSchool";

function SchoolsPage() {
  const { data: session }: any = useSession();
  return <RemoteSchool session={session} />;
}

export default withAuth(SchoolsPage, true, ["SUPER_ADMIN"]);
