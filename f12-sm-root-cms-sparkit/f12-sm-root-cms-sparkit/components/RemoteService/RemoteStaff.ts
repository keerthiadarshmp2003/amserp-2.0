import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteStaff = dynamic<any>(() => loadRemoteComponent("user/StaffList"), {
  ssr: false,
});

export default RemoteStaff;
