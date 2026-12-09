import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteModal = dynamic<any>(() => loadRemoteComponent("utl/UtlModal"), {
  ssr: false,
});

export default RemoteModal;
