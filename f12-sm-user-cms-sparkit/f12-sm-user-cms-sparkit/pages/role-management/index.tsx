import withAuth from "@/components/auth/withAuth";
import RolesManagementList from "@/components/RoleManagement/RolesList";
import { useSession } from "next-auth/react";
import React from "react";

function RolesList() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  return <RolesManagementList orgId={orgId} session={session} />;
}

export default withAuth(RolesList, true);
