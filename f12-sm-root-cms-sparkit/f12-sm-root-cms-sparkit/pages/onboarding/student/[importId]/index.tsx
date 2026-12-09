import OnBoardingStudentDetails from "@/components/OnBoarding/OnBoardList/OnBoardingStudentDetails";
import OnBoarding from "@/components/OnBoarding/OnBoarding";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function OnBoardingStudent() {
  const { data: session }: any = useSession();
  const router = useRouter();
  const orgId: any = session?.orgId;
  const importId: any = router.query.importId;

  return (
    <OnBoardingStudentDetails
      importId={importId}
      orgId={orgId}
      session={session}
    />
  );
}

export default withAuth(OnBoardingStudent, true);
