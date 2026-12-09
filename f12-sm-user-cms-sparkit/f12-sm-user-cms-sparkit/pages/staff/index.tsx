import StaffList from "@/components/Staff/StaffList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Staff() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  return <StaffList orgId={orgId} session={session} />;
}

export default withAuth(Staff, true);
