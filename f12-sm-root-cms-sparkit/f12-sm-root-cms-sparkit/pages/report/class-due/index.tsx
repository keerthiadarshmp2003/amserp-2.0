import ClassReport from "@/components/Report/Class/ClassReport";
import ClassDueReport from "@/components/Report/ClassDue/ClassDueReport";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";

function Report() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <ClassDueReport orgId={orgId} session={session} />;
}

export default withAuth(Report, true);
