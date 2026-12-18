import React from "react";
import withAuth from "@/components/auth/withAuth";
import SystemUpdates from "@/components/SystemUpdates/SystemUpdates";

function SystemUpdatesPage() {
  return <SystemUpdates />;
}

export default withAuth(SystemUpdatesPage, true, ["SUPER_ADMIN"]);
