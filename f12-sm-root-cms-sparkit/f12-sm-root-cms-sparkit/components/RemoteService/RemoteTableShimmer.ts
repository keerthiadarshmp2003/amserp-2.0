import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteTableShimmer = dynamic<any>(() => loadRemoteComponent("utl/UtlTableShimmer"), {
  ssr: false,
});

export default RemoteTableShimmer;
