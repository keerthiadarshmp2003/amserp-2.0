import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteMiniHeader = dynamic<any>(() => loadRemoteComponent("utl/UtlMinHeader"), {
  ssr: false,
});

export default RemoteMiniHeader;
