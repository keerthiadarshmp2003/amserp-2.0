import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteBackButton = dynamic<any>(() => loadRemoteComponent("utl/UtlGoBack"), {
  ssr: false,
});

export default RemoteBackButton;
