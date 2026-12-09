import withAuth from "@/components/auth/withAuth";
import SocialAttributes from "@/components/Student/Other/SocialAttributes";
import { AttributesType } from "@/interface/student/student";
import { useSession } from "next-auth/react";
import React from "react";

function StudentCaste() {
  const { data: session }: any = useSession();
  const orgId: any = session?.oi;
  const type: AttributesType = AttributesType.CASTE;

  return <SocialAttributes orgId={orgId} session={session} type={type} />;
}

export default withAuth(StudentCaste, true);
