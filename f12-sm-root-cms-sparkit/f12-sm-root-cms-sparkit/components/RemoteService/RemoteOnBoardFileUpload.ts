import dynamic from "next/dynamic";
import { loadRemoteComponent } from "@/lib/mfRuntime";

const RemoteOnBoardFileUpload = dynamic<any>(() => loadRemoteComponent("utl/UtlExcelUpload"), {
  ssr: false,
});

export default RemoteOnBoardFileUpload;
