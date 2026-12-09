import OnBoardingStudentList from "@/components/OnBoarding/OnBoardList/OnBoardingStudentList";
import OnBoarding from "@/components/OnBoarding/OnBoarding";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function OnBoardingStudent() {
  const router = useRouter();
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  const fileId: any = router.query.onboardingId;

  return (
    <OnBoardingStudentList fileId={fileId} orgId={orgId} session={session} />
  );
}

export default withAuth(OnBoardingStudent, true);
