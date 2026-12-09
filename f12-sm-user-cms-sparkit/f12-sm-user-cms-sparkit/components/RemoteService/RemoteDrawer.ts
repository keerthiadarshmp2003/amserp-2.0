import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteDrawer = dynamic<any>(() => loadRemoteComponent("utl/UtlDrawer"), {
  ssr: false,
});

export default RemoteDrawer;
