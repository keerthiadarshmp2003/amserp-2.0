import React from "react";
import useIsTeacher from "../Utilities/isTeacher";
import { Grid } from "@mui/material";
import { ShimmerThumbnail } from "react-shimmer-effects";

export default function DashboardShimmer() {
  const isTeacher = useIsTeacher();
  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={12} md={12}>
          <div className="container items-center  m-auto ">
            <div className="flex flex-wrap  bg-white divide-y rounded-sm shadow-sm xl:divide-x xl:divide-y-0">
              <div className="w-full h-[30vh] p-1 xl:w-1/4 sm:!w-1/4">
                <ShimmerThumbnail className="!h-[28.5vh]" />
              </div>
              <div className="w-full h-[30vh] p-1 xl:w-1/4 sm:!w-1/4">
                <ShimmerThumbnail className="!h-[28.5vh]" />
              </div>
              <div className="w-full h-[30vh] p-1 xl:w-1/4 sm:!w-1/4">
                <ShimmerThumbnail className="!h-[28.5vh]" />
              </div>
              <div className="w-full h-[30vh] p-1 xl:w-1/4 sm:!w-1/4">
                <ShimmerThumbnail className="!h-[28.5vh]" />
              </div>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} sm={isTeacher ? 6 : 9} md={isTeacher ? 6 : 9}>
          <div className=" h-[60vh] bg-white p-1 divide-y rounded-sm shadow-sm xl:divide-x xl:divide-y-0">
            <ShimmerThumbnail className="!h-[58.5vh]" />
          </div>
        </Grid>
        <Grid item xs={12} sm={3} md={3}>
          <Grid item xs={12} sm={12} md={12}>
            <div className="w-full  bg-white p-1  rounded-sm shadow-sm h-[28vh]">
              <ShimmerThumbnail className="!h-[26.5vh]" />
            </div>
            <div className="w-full  bg-white p-1 mt-5 rounded-sm shadow-sm h-[28vh]">
              <ShimmerThumbnail className="!h-[26.5vh]" />
            </div>
          </Grid>
        </Grid>
        {isTeacher && (
          <Grid item xs={12} sm={3} md={3}>
            <div className="w-full  bg-white p-1  rounded-sm shadow-sm h-[60vh]">
              <ShimmerThumbnail className="!h-[58.5vh]" />
            </div>
          </Grid>
        )}
      </Grid>
    </div>
  );
}
