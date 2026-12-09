import withAuth from "@/components/auth/withAuth";
import StaffView from "@/components/Staff/View/StaffView";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

function Staff() {
  const { data: session }: any = useSession();
  const router: any = useRouter();
  const staffId = router?.query?.studentId;

  return <StaffView session={session} staffId={staffId} />;
}

export default withAuth(Staff, true);
