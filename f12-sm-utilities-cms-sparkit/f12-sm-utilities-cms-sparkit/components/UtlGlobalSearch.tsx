import { Close, Done } from "@mui/icons-material";
import { Button, Grid, useMediaQuery, useTheme } from "@mui/material";
import React from "react";
import "tailwindcss/tailwind.css";
import UtlButton from "./UtlButton";

export default function UtlGlobalSearch({
  children,
  filter,
  className,
  handleSearch,
}: any) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <>
      {filter && (
        <div
          className={`tw-global-filter-container  ${isMobile && "mt-[280px]"} ${
            className ?? ""
          } `}
        >
          <Grid container className={`max-w-[420px] sm:max-h-[190px]`}>
            {children}
          </Grid>
        </div>
      )}
    </>
  );
}
