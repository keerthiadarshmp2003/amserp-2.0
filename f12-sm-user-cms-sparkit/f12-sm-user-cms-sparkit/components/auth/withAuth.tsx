import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { NextPageContext } from "next";
import { getSession, signOut, useSession } from "next-auth/react";
import { Box, Button, Paper, Typography } from "@mui/material";

export default function withAuth(
  InnerComponent: any,
  authorisationRequired?: boolean,
  allowedRoles?: string[]
) {
  function Auth(props: any) {
    const router = useRouter();
    const { data: session, status }: any = useSession();
    const [shortCode, setShortCode] = useState<string | null>(null);

    useEffect(() => {
      const storedShortCode = localStorage.getItem("shortCode");
      if (storedShortCode) {
        setShortCode(storedShortCode);
      }
    }, []);

    useEffect(() => {
      if (
        status !== "loading" &&
        authorisationRequired &&
        (!session || !session.accessToken)
      ) {
        router.replace("/auth/login");
      }
    }, [status, session, router]);

    if (authorisationRequired && (!session || !session.accessToken)) {
      return null;
    }

    const userRoles: string[] = Array.isArray(session?.roles)
      ? session.roles.map((r: any) => String(r).toUpperCase())
      : [];
    const orgRoles: string[] = Array.isArray(session?.teacher)
      ? session.teacher.map((r: any) => String(r).toUpperCase())
      : session?.teacher
      ? [String(session.teacher).toUpperCase()]
      : [];

    const effectiveRole =
      userRoles.includes("SUPER_ADMIN") || orgRoles.includes("SUPER_ADMIN")
        ? "SUPER_ADMIN"
        : userRoles.includes("ADMIN") || orgRoles.includes("ADMIN")
        ? "ADMIN"
        : orgRoles.includes("TEACHER")
        ? "TEACHER"
        : orgRoles.includes("PARENT")
        ? "PARENT"
        : "GUEST";

    const isAdminPage = router.pathname !== "/";
    const roleAllowed =
      effectiveRole === "SUPER_ADMIN" ||
      (effectiveRole === "ADMIN" && router.pathname !== "/school") ||
      !isAdminPage;

    const explicitAllowed =
      !allowedRoles ||
      allowedRoles.map((r) => r.toUpperCase()).includes(effectiveRole);

    if (authorisationRequired && (!roleAllowed || !explicitAllowed)) {
      return (
        <Box
          sx={{
            minHeight: "65vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}
        >
          <Paper elevation={2} sx={{ maxWidth: 480, width: "100%", p: 4, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight={700} color="#dc2626" gutterBottom>
              Access Restricted
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Your account role (<strong>{effectiveRole}</strong>) does not have permission to access{" "}
              <code>{router.pathname}</code>.
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="contained"
                onClick={() => router.push("/")}
                sx={{ bgcolor: "#039c7f", "&:hover": { bgcolor: "#02826a" }, textTransform: "none" }}
              >
                Home
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => signOut({ callbackUrl: "/auth/login" })}
                sx={{ textTransform: "none" }}
              >
                Logout
              </Button>
            </Box>
          </Paper>
        </Box>
      );
    }

    return <InnerComponent {...props} shortCode={shortCode} />;
  }

  Auth.getInitialProps = async (context: NextPageContext) => {
    const { res } = context;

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
