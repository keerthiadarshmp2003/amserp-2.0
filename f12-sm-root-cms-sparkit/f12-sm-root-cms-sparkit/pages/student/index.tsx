import StudentList from "@/components/Student/StudentList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Student() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <StudentList orgId={orgId} session={session} />;
}

export default withAuth(Student, true);
