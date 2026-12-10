import { useSession } from "next-auth/react";
import { getEffectiveRole } from "@/lib/roles";

const useIsTeacher = () => {
  const { data: session }: any = useSession();
  return getEffectiveRole(session) === "TEACHER";
};

export default useIsTeacher;
