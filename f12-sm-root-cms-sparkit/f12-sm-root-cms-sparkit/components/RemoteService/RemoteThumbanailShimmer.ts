import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteThumbanailShimmer = dynamic<any>(() => loadRemoteComponent("utl/UtlThumbnail"), {
  ssr: false,
});

export default RemoteThumbanailShimmer;
