import Dashboard from "@/components/Dashboard/Dashboard";
import withAuth from "@/components/auth/withAuth";
import { getEffectiveRole } from "@/lib/roles";
import { Box, Button, Paper, Typography } from "@mui/material";
import { signOut, useSession } from "next-auth/react";
import React from "react";
import "tailwindcss/tailwind.css";

function Home() {
  const { data: session }: any = useSession();
  const role = getEffectiveRole(session);

  if (role === "PARENT") {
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
        <Paper elevation={2} sx={{ maxWidth: 520, width: "100%", p: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} color="#039c7f" gutterBottom>
            Guardian Account — Mobile App Access
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            You are signed in as a <strong>Guardian (PARENT)</strong>. School administration
            modules are restricted to Admin/Super Admin roles. Please use the{" "}
            <strong>AMSERP 2.0 Android / iOS Mobile App</strong> to view your child&apos;s
            attendance, homework, classwork, notices, and fees.
          </Typography>
          <Button
            variant="contained"
            color="error"
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            sx={{ textTransform: "none" }}
          >
            Sign Out / Switch Account
          </Button>
        </Paper>
      </Box>
    );
  }

  return <Dashboard />;
}

export default withAuth(Home, true);
