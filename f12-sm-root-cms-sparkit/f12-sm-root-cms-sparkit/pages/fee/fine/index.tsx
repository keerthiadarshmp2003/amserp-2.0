import CategoryList from "@/components/Payment/Category/CategoryList";
import FineList from "@/components/Payment/Category/Subcategory/Fine/FineList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Category() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <FineList orgId={orgId} session={session} />;
}

export default withAuth(Category, true);
