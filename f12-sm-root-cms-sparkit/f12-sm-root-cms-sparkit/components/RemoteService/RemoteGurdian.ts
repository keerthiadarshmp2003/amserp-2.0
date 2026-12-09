import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteGuardian = dynamic<any>(() => loadRemoteComponent("user/GurdianList"), {
  ssr: false,
});

export default RemoteGuardian;
