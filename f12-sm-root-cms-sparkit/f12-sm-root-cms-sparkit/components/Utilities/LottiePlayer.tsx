import React from "react";
import { Lottie } from "lottie-react";

interface LottiePlayerProps {
  animationData?: object | string;
  src?: object | string;
  loop?: boolean | number;
  autoplay?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Compatibility wrapper preserving v2 `animationData` prop semantics on lottie-react v3+.
 */
export default function LottiePlayer({
  animationData,
  src,
  loop = true,
  autoplay = true,
  style,
  className,
}: LottiePlayerProps) {
  const source = src ?? animationData;
  if (!source) return null;

  return (
    <Lottie
      src={source}
      loop={loop}
      autoplay={autoplay}
      style={style}
      className={className}
    />
  );
}
