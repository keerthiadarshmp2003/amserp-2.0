import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { NextPageContext } from "next";
import { getSession, signOut, useSession } from "next-auth/react";

interface WithAuthOpts {}

export default function withAuth(
  InnerComponent: any,
  authorisationRequired?: boolean,
  allowedRoles?: any
) {
  function Auth(props: any) {
    const router = useRouter();
    const { data: session }: any = useSession();
    const user: any = useSession();
    const [shortCode, setShortCode] = useState<string | null>(null);

    useEffect(() => {
      const storedShortCode = localStorage.getItem("shortCode");
      if (storedShortCode) {
        setShortCode(storedShortCode);
      }
    }, []);

    if (
      authorisationRequired &&
      (!session || (session && !session.accessToken)) &&
      typeof window !== "undefined"
    ) {
      router.push("/auth/login");
      signOut();
    }
    let unauthorizedAccess = false;
    if (allowedRoles) {
      unauthorizedAccess = user[0].roles.every(
        (role: any) => !allowedRoles.includes(role)
      );
    }

    if (unauthorizedAccess) {
      // router.push("/auth/permission");
    }
    return <InnerComponent {...props} shortCode={shortCode} />;
  }

  Auth.getInitialProps = async (context: NextPageContext) => {
    const { req, res, query } = await context;
    const { shortCode } = query;

    if (!res) {
      return {};
    }
    const session = await getSession(context);
    if (!session && authorisationRequired) {
      res.writeHead(302, {
        Location: `/auth/login`,
      });
      res.end();
      return;
    }
    return {
      session,
      ...(InnerComponent.getInitialProps
        ? await InnerComponent.getInitialProps(context)
        : {}),
    };
  };

  return Auth;
}
