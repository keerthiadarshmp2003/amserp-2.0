import React from "react";
import { Box, Chip, Paper, Typography, Button } from "@mui/material";
import Link from "next/link";

const EXPOSED_MODULES = [
  "UtlSearch",
  "UtlMinHeader",
  "UtlDrawer",
  "UtlModal",
  "UtlButton",
  "UtlLoading",
  "UtlImageUpload",
  "UtlShimmer",
  "UtlTableShimmer",
  "UtlTableInstant",
  "UtlThumbnail",
  "UtlGoBack",
  "UtlCustomTabPanel",
  "UltFileShimmer",
  "UtlExcelUpload",
  "UtlNoDataNonList",
];

export default function Home() {
  const mainCmsUrl = process.env.MAIN_CMS_URL || "http://localhost:3000";
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f7f8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
      }}
    >
      <Paper elevation={2} sx={{ maxWidth: 680, width: "100%", p: 4, borderRadius: 2 }}>
        <Typography variant="h5" fontWeight={700} color="#039c7f" gutterBottom>
          Utilities CMS — Module Federation 2.0 Remote (utl)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          This service provides shared UI components to User CMS and Main CMS via{" "}
          <code>/mf/remoteEntry.js</code>. Open the main application at{" "}
          <strong>{mainCmsUrl}</strong> to use the full School Management System.
        </Typography>

        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Exposed MF 2.0 Modules ({EXPOSED_MODULES.length})
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
          {EXPOSED_MODULES.map((mod) => (
            <Chip key={mod} label={`utl/${mod}`} size="small" variant="outlined" />
          ))}
        </Box>

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button
            component="a"
            href={mainCmsUrl}
            variant="contained"
            sx={{ bgcolor: "#039c7f", "&:hover": { bgcolor: "#02826a" }, textTransform: "none" }}
          >
            Open Main CMS
          </Button>
          <Button
            component={Link}
            href="/mf/remoteEntry.js"
            variant="outlined"
            sx={{ textTransform: "none", borderColor: "#039c7f", color: "#039c7f" }}
          >
            Inspect /mf/remoteEntry.js
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
