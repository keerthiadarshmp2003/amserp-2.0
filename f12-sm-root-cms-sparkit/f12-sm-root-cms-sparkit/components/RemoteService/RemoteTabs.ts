import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteTabs = dynamic<any>(() => loadRemoteComponent("utl/UtlCustomTabPanel"), {
  ssr: false,
});

export default RemoteTabs;
