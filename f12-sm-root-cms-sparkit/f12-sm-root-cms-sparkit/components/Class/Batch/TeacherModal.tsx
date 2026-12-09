import RemoteSearch from "@/components/RemoteService/RemoteSearch";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import TrimCharacter from "@/components/Utilities/TrimmerCharacter";
import { BatchTeacherProps } from "@/interface/class/class";
import LinkTeacher from "@/network/api/authenticated/batch/LinkTeacher";
import {
  changepage,
  fetchStaffList,
  searchforlist,
} from "@/redux/slice/staff/staffListSlice";
import {
  AddLink,
  FiberSmartRecord,
  RadioButtonChecked,
} from "@mui/icons-material";
import { Button, Checkbox, TablePagination } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

export default function TeacherModal({
  classId,
  orgId,
  teacherId,
  batchId,
  handleClose,
  handleLoadApi,
  session,
  linkedTeacherList,
}: BatchTeacherProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const teacher = useSelector((state: any) => state.staffStoreList.data);
  const page = useSelector((state: any) => state.staffStoreList.page);
  const count = useSelector((state: any) => state.staffStoreList.count);
  const search = useSelector((state: any) => state.staffStoreList.search);
  const status = useSelector((state: any) => state.staffStoreList.status);
  const [selectedTeachers, setSelectedTeachers] = useState<any>([]);

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const handleSelectedTeacher = (row: any) => {
    const isChecked = selectedTeachers.some(
      (teacher: any) => teacher.userId === row.userId
    );

    if (isChecked) {
      setSelectedTeachers(
        selectedTeachers.filter((teacher: any) => teacher.userId !== row.userId)
      );
    } else {
      setSelectedTeachers([...selectedTeachers, row]);
    }
    classId;
  };

  const filteredTeacher = teacher?.filter(
    (row: any) =>
      !linkedTeacherList?.some(
        (teacher: any) => teacher.teacherId === row.userId
      )
  );

  // status handle on mobile app
  const handleLinkTeacher = async () => {
    const teacherId = selectedTeachers
      .map((teacherId: any) => teacherId.userId)
      .join(",");

    try {
      let createRoute = new LinkTeacher(batchId);
      createRoute.input(orgId, classId, teacherId);
      let res = await createRoute.fetch(session);
      if (res.success) {
        toast.success("Teacher linked successfully");
        handleClose();
        handleLoadApi();
      }
    } catch (e) {
      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    dispatch(fetchStaffList({ session, orgId, role: "TEACHER", t: "teacher" }));
  }, [search, page]);

  return (
    <>
      <div className="tw-view-container flex justify-between ">
        <>
          <div className="w-[49vh] mr-2">
            <div className="tw-grid">
              <FiberSmartRecord className="tw-view-icon" />
              <p className="tw-view-text">Teacher List</p>
            </div>
            <RemoteSearch
              containerClassName="!min-w-[200px] mb-4"
              functionIn={(value: string) => {
                dispatch(searchforlist(value));
              }}
            />
            {status !== "loading" ? (
              filteredTeacher.map((row: any) => (
                <div
                  key={row?.name}
                  className="my-2  flex items-center justify-between bg-slate-200 shadow-inner rounded-[8px] px-3 py-0 w-full"
                >
                  <p>{TrimCharacter(row?.name)}</p>
                  <Checkbox
                    className="custom-checkbox"
                    checked={selectedTeachers.some(
                      (teacher: any) => teacher.userId === row.userId
                    )}
                    onClick={() => handleSelectedTeacher(row)}
                  />
                </div>
              ))
            ) : (
              <div className="tw-view-container">
                <RemoteThumbanailShimmer
                  className="!mb-0 !w-full"
                  height={150}
                />
              </div>
            )}

            <TablePagination component="div"
              className={"tw-pagination"}
              count={filteredTeacher?.length ?? 0}
              page={page ? page - 1 : 0}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[]}
            />
          </div>
          <div className="w-[49vh] ml-2">
            <div className="tw-grid">
              <FiberSmartRecord className="tw-view-icon" />
              <p className="tw-view-text">Selected Teacher List</p>
            </div>
            {selectedTeachers?.length !== 0 && (
              <Button
                onClick={handleLinkTeacher}
                sx={{ textTransform: "none" }}
                className="tw-button !px-3 !py-[2px] float-end !mb-5"
              >
                <AddLink className="mr-2" /> Link
              </Button>
            )}

            {selectedTeachers?.map((row: any, index: number) => (
              <div
                key={row?.name}
                className="my-2 flex items-center justify-between bg-[#33dcbd61] shadow-inner rounded-[8px] px-3 py-[9px]  w-full"
              >
                <p>{TrimCharacter(row?.name)}</p>
              </div>
            ))}
          </div>
        </>
      </div>
    </>
  );
}
