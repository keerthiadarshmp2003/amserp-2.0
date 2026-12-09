import StudentForm from "@/components/Student/StudentForm";
import StudentView from "@/components/Student/StudentView";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Form() {
  const { data: session }: any = useSession();
  const router: any = useRouter();
  const studentId = router?.query?.studentId;

  return <StudentView session={session} studentId={studentId} />;
}

export default withAuth(Form, true);
