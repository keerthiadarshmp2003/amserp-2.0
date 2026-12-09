import MyProfile from "@/components/Profile/Profile";
import ProfileDetails from "@/components/Profile/Profile";
import SubjectList from "@/components/Subject/SubjectList";
import withAuth from "@/components/auth/withAuth";
import { useSession } from "next-auth/react";
import React from "react";

function Profile() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;

  return <MyProfile orgId={orgId} session={session} />;
}

export default withAuth(Profile, true);
