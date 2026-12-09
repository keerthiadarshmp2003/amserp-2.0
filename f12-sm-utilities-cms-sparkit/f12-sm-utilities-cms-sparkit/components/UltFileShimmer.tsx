import React from "react";
import { ShimmerThumbnail } from "react-shimmer-effects";
import UtlNoData from "./UtlNoData";

const FileShimmer = () => {
  return (
    <div className="flex cursor-pointer flex-col justify-start items-center w-[135px] h-[140px]">
      <ShimmerThumbnail className={"!w-[120px] !h-[120px]"} />
    </div>
  );
};

const UltFileShimmer = ({
  data,
  handleApi,
  status,
}: {
  data: number;
  handleApi: () => void;
  status: string;
}) => {
  const shimmerItems = Array.from({ length: 21 }, (_, index) => (
    <FileShimmer key={index} />
  ));

  return (
    <div className="flex flex-wrap w-full h-full">
      {status === "loading" ? (
        shimmerItems
      ) : data === 0 ? (
        <UtlNoData handleApi={handleApi} />
      ) : null}
    </div>
  );
};

export default UltFileShimmer;
