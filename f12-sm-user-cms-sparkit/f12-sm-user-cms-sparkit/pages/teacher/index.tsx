import TeacherList from "@/components/Teacher/TeacherList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Teacher() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <TeacherList session={session} orgId={orgId} />;
}

export default withAuth(Teacher, true);
