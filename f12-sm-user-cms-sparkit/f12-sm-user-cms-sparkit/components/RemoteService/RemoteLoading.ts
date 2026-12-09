import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteLoading = dynamic<any>(() => loadRemoteComponent("utl/UtlLoading"), {
  ssr: false,
});

export default RemoteLoading;
