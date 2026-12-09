import { Close, Done } from "@mui/icons-material";
import { Button, Grid, useMediaQuery, useTheme } from "@mui/material";
import React from "react";
import "tailwindcss/tailwind.css";
import UtlButton from "./UtlButton";

export default function UtlFilter({
  children,
  filter,
  className,
  handleFilter,
  handleApplyFilter,
}: any) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <>
      {filter && (
        <div
          className={`tw-filter-container  ${isMobile && "mt-[280px]"} ${
            className ?? ""
          } `}
        >
          <Grid container className={`max-w-[420px] sm:max-h-[270px] `}>
            {children}
          </Grid>
          <div className="flex">
            <UtlButton
              title="Close"
              onClick={handleFilter}
              className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
              spanClassName="!ml-0"
              icon={<Close />}
              isForm={true}
            />
            <UtlButton
              title="Apply"
              onClick={handleApplyFilter}
              spanClassName="!ml-0"
              isForm={true}
              icon={<Done />}
            />
          </div>
        </div>
      )}
    </>
  );
}
