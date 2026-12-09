import LibraryList from "@/components/Library/LibraryList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Subject() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <LibraryList orgId={orgId} session={session} />;
}

export default withAuth(Subject, true);
