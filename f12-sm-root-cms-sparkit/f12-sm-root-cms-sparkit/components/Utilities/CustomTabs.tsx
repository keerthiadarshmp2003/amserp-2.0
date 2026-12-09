import React from "react";
import Box from "@mui/material/Box";

export interface UtlTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
  isView: boolean;
}

export function CustomTabs(props: UtlTabPanelProps) {
  const { children, value, index, isView, ...other } = props;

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
            backgroundColor: isView ? "#fff" : "#fff",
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
