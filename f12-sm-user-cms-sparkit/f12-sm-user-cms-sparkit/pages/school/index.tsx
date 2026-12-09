import SchoolList from "@/components/School/SchoolList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Staff() {
  const { data: session }: any = useSession();
  return <SchoolList session={session} />;
}

export default withAuth(Staff, true);
