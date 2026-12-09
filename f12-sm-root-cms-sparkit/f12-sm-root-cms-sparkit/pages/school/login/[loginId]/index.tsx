import RemoteLogin from "@/components/RemoteService/RemoteLogin";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React, { useLayoutEffect } from "react";

export default function Login(props: any) {
  const { data: session }: any = useSession();
  const router = useRouter();
  const shortCode: any = router.query.loginId;

  useLayoutEffect(() => {
    if (session?.accessToken) {
      router.replace("/");
    }
  }, [session]);

  return (
    <RemoteLogin
      signIn={signIn}
      session={session}
      router={router}
      csrfToken={props?.csrfToken}
      shortCode={shortCode}
      isAssociationLogin="1"
    />
  );
}
