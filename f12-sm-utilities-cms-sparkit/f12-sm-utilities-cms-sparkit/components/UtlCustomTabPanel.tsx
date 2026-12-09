import React from "react";
import { UtlTabPanelProps } from "@/interface/utl";
import Box from "@mui/material/Box";

export function UtlCustomTabPanel(props: UtlTabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box
          sx={{
            backgroundColor: "#fff",
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            minHeight: "58vh",
          }}
        >
          {children}
        </Box>
      )}
    </div>
  );
}
