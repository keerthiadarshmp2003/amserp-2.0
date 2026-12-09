import { UtlThumbnailProps } from "@/interface/utl";
import { TableCell } from "@mui/material";
import React from "react";
import { ShimmerThumbnail } from "react-shimmer-effects";

export default function UtlThumbnail(props: UtlThumbnailProps) {
  const { className, height } = props;
  return (
    <>
      <ShimmerThumbnail className={className} height={height} rounded />
    </>
  );
}
