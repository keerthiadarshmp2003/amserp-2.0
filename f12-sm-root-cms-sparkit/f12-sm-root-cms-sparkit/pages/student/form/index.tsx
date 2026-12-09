import ClassList from "@/components/Class/ClassList";
import StudentForm from "@/components/Student/StudentForm";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Form() {
  const { data: session }: any = useSession();
  const orgId = session?.io;

  return <StudentForm orgId={orgId} session={session} />;
}

export default withAuth(Form, true);
