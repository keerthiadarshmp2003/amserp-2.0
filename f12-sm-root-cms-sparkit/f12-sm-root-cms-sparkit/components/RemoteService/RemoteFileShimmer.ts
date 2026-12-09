import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteFileShimmer = dynamic<any>(() => loadRemoteComponent("utl/UltFileShimmer"), {
  ssr: false,
});

export default RemoteFileShimmer;
