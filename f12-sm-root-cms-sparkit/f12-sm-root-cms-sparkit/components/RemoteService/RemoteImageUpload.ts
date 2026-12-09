import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteImageUpload = dynamic<any>(() => loadRemoteComponent("utl/UtlImageUpload"), {
  ssr: false,
});

export default RemoteImageUpload;
