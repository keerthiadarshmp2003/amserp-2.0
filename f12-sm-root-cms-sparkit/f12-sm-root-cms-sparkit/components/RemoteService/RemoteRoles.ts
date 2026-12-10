import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteRoles = dynamic<any>(() => loadRemoteComponent("user/RolesList"), {
  ssr: false,
});

export default RemoteRoles;
