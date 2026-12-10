import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteSchool = dynamic<any>(() => loadRemoteComponent("user/SchoolList"), {
  ssr: false,
});

export default RemoteSchool;
