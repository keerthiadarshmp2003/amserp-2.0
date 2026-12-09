import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteTeacher = dynamic<any>(() => loadRemoteComponent("user/TeacherList"), {
  ssr: false,
});

export default RemoteTeacher;
