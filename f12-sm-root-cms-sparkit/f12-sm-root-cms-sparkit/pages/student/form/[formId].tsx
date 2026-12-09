import StudentForm from "@/components/Student/StudentForm";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

function Form() {
  const { data: session }: any = useSession();
  const router: any = useRouter();
  const studentId = router?.query?.formId;

  return <StudentForm session={session} studentId={studentId} />;
}

export default withAuth(Form, true);
