import React from "react";

const ShimmerImage = ({ src, alt }: any) => {
  return (
    <div className="shimmer-wrapper">
      <div className="shimmer-effect"></div>
      <img src={src} alt={alt} className="shimmer-image" />
    </div>
  );
};

export default ShimmerImage;
