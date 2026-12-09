import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteButton = dynamic<any>(() => loadRemoteComponent("utl/UtlButton"), {
  ssr: false,
});

export default RemoteButton;
