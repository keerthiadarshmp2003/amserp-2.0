import CategoryList from "@/components/Payment/Category/CategoryList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Category() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <CategoryList orgId={orgId} session={session} />;
}

export default withAuth(Category, true);
