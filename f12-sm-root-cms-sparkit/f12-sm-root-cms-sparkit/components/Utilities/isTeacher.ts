import { useSession } from "next-auth/react";

const useIsTeacher = () => {
    const { data: session }: any = useSession();
    return session?.roles?.includes("USER") && session?.teacher?.toString() === "TEACHER";
};

export default useIsTeacher;
