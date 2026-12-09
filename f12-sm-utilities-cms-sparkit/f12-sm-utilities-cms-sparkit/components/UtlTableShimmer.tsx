import { UtlTableShimmerProps } from "@/interface/utl";
import { TableCell } from "@mui/material";
import React from "react";
import { ShimmerTitle } from "react-shimmer-effects";

export default function UtlTableShimmer(props: UtlTableShimmerProps) {
  const { count, shimmer } = props;

  // const cells = [];
  // for (let index = 0; index < count; index++) {
  //   cells.push(
  //     <TableCell key={index}>
  //       <ShimmerTitle  {...shimmer} />
  //     </TableCell>
  //   );
  // }

  return (
    <>
      <TableCell colSpan={count}>
        <ShimmerTitle {...shimmer} />
      </TableCell>
    </>
  );
}
