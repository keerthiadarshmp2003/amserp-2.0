import withAuth from "@/components/auth/withAuth";
import { Box, Button, Paper, Typography } from "@mui/material";
import React from "react";

function Home() {
  const mainCmsUrl = process.env.MAIN_CMS_URL || "http://localhost:3000";
  return (
    <Box
      sx={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
      }}
    >
      <Paper elevation={2} sx={{ maxWidth: 560, width: "100%", p: 4, borderRadius: 2 }}>
        <Typography variant="h5" fontWeight={700} color="#039c7f" gutterBottom>
          User CMS — Module Federation 2.0 Remote (user)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          This service exposes Login, Staff, Teacher, Guardian, and School modules at{" "}
          <code>/mf/remoteEntry.js</code> to Main CMS. Use the sidebar to view
          Staff, Teachers, Gurdians, or Roles, or open the main portal at{" "}
          <strong>{mainCmsUrl}</strong>.
        </Typography>
        <Button
          component="a"
          href={mainCmsUrl}
          variant="contained"
          sx={{ bgcolor: "#039c7f", "&:hover": { bgcolor: "#02826a" }, textTransform: "none" }}
        >
          Open Main CMS
        </Button>
      </Paper>
    </Box>
  );
}

export default withAuth(Home, true);
