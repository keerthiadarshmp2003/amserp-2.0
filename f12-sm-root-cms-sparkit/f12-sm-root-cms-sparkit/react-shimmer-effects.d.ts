declare module 'react-shimmer-effects' {
    import * as React from 'react';

    export interface ShimmerThumbnailProps {
        className?: string;
        width?: number | string;
        height?: number | string;
        rounded?: boolean;
    }

    export const ShimmerThumbnail: React.FC<ShimmerThumbnailProps>;
}
