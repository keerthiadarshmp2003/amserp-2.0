import CategoryView from "@/components/Payment/Category/CategoryView";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Category() {
  const router: any = useRouter();
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  const categoryId = router?.query?.categoryId;

  return (
    <CategoryView orgId={orgId} session={session} categoryId={categoryId} />
  );
}

export default withAuth(Category, true);
