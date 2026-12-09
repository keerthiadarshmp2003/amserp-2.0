import RemoteGuardian from "@/components/RemoteService/RemoteGurdian";
import withAuth from "@/components/auth/withAuth";
import {
  changepage,
  fetchStudentList,
} from "@/redux/slice/student/studentListSlice";
import { useSession } from "next-auth/react";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import student from "../student";

function Guardian() {
  const { data: session }: any = useSession();
  const orgId: any = session?.orgId;
  const student = useSelector((state: any) => state.studentStoreList.data);
  const page = useSelector((state: any) => state.studentStoreList.page);
  const count = useSelector((state: any) => state.studentStoreList.count);

  return (
    <RemoteGuardian
      orgId={orgId}
      session={session}
      studentList={student}
      fetchStudentList={fetchStudentList}
      changepage={changepage}
      count={count}
      page={page}
    />
  );
}

export default withAuth(Guardian, true);
