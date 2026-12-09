import RemoteLogin from "@/components/RemoteService/RemoteLogin";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React, { useLayoutEffect } from "react";

export default function Login(props: any) {
  const { data: session }: any = useSession();
  const router = useRouter();

  useLayoutEffect(() => {
    if (session?.accessToken) {
      router.replace("/");
    }
  }, [session]);

  return (
    <RemoteLogin
      signIn={signIn}
      session={session}
      csrfToken={props?.csrfToken}
      shortCode={process.env.SHORT_CODE}
      router={router}
      isAssociationLogin="1"
    />
  );
}
