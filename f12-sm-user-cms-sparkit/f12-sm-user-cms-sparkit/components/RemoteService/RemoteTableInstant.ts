import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteTableInstant = dynamic<any>(() => loadRemoteComponent("utl/UtlTableInstant"), {
  ssr: false,
});

export default RemoteTableInstant;
