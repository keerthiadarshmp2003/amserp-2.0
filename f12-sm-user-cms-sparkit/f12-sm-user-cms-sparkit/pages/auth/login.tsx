import Login from "@/components/Login";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import React from "react";

export default function LoginPage(props: any) {
  const { data: session }: any = useSession();
  const router = useRouter();
  return (
    <Login
      csrfToken={props?.csrfToken}
      session={session}
      signIn={signIn}
      shortCode={process.env.SHORT_CODE}
      router={router}
      isAssociationLogin="1"
    />
  );
}
