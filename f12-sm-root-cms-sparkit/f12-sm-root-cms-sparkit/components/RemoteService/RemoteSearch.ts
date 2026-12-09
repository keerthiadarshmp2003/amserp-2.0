import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteSearch = dynamic<any>(() => loadRemoteComponent("utl/UtlSearch"), {
  ssr: false,
});

export default RemoteSearch;
