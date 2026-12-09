import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteNoDataNonList = dynamic<any>(() => loadRemoteComponent("utl/UtlNoDataNonList"), {
  ssr: false,
});

export default RemoteNoDataNonList;
