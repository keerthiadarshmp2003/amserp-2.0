import withAuth from "@/components/auth/withAuth";
import StaffEditForm from "@/components/Staff/Form/StaffEditForm";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Form() {
  const { data: session }: any = useSession();
  const router: any = useRouter();
  const staffId = router?.query?.formId;

  return <StaffEditForm session={session} staffId={staffId} />;
}

export default withAuth(Form, true);
