import React from "react";
import { useSession } from "next-auth/react";
import withAuth from "@/components/auth/withAuth";
import RemoteRoles from "@/components/RemoteService/RemoteRoles";

function RoleManagementPage() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  return <RemoteRoles orgId={orgId} session={session} />;
}

export default withAuth(RoleManagementPage, true, ["SUPER_ADMIN"]);
