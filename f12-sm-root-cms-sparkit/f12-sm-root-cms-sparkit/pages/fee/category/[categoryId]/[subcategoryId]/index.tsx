import CategoryView from "@/components/Payment/Category/CategoryView";
import SubCategoryView from "@/components/Payment/Category/Subcategory/SubCategoryView";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function SubCategory() {
  const router: any = useRouter();
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  const categoryId = router?.query?.categoryId;
  const subcategoryId = router?.query?.subcategoryId;

  return (
    <SubCategoryView
      orgId={orgId}
      session={session}
      categoryId={categoryId}
      subcategoryId={subcategoryId}
    />
  );
}

export default withAuth(SubCategory, true);
