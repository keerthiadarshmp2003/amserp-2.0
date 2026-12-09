import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteLogin = dynamic<any>(() => loadRemoteComponent("user/Login"), {
  ssr: false,
});

export default RemoteLogin;
