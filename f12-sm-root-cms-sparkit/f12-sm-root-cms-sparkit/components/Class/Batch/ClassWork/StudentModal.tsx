import RemoteSearch from "@/components/RemoteService/RemoteSearch";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import TrimCharacter from "@/components/Utilities/TrimmerCharacter";
import { ClassWorkStudentProps } from "@/interface/classWork/classWork";
import {
  changepage,
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { AddLink, FiberSmartRecord } from "@mui/icons-material";
import { Button, Checkbox, TablePagination } from "@mui/material";
import Lottie from "@/components/Utilities/LottiePlayer";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import NoData from "@/public/Icons/nodata.json";

export default function StudentModal({
  classId,
  orgId,
  divisionId,
  session,
  selectedStudents,
  setSelectedStudents,
  linkedStudentList,
  handleClose,
}: ClassWorkStudentProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const student = useSelector((state: any) => state.studentStoreList.data);
  const page = useSelector((state: any) => state.studentStoreList.page);
  const count = useSelector((state: any) => state.studentStoreList.count);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const status = useSelector((state: any) => state.studentStoreList.status);

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const handleSelectedStudent = (row: any) => {
    const isChecked = selectedStudents.some(
      (student: any) => student.id === row.id
    );

    if (isChecked) {
      setSelectedStudents(
        selectedStudents.filter((student: any) => student.id !== row.id)
      );
    } else {
      setSelectedStudents([...selectedStudents, row]);
    }
    classId;
  };

  const filteredStudent = student?.filter(
    (row: any) =>
      !linkedStudentList?.some((student: any) => student.studentId === row.id)
  );

  useEffect(() => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId,
        divisionId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  }, [search, page]);

  return (
    <>
      <div className="tw-view-container flex justify-between ">
        <>
          <div className="w-[49vh] mr-2">
            <div className="tw-grid">
              <FiberSmartRecord className="tw-view-icon" />
              <p className="tw-view-text">Students</p>
            </div>
            <RemoteSearch
              containerClassName="!min-w-[200px] mb-4"
              functionIn={(value: string) => {
                dispatch(searchforlist(value));
              }}
            />
            {status !== "loading" ? (
              filteredStudent && filteredStudent?.length > 0 ? (
                filteredStudent.map((row: any) => (
                  <div
                    key={row?.name}
                    className="my-2  flex items-center justify-between bg-slate-200 shadow-inner rounded-[8px] px-3 py-0 w-full"
                  >
                    <p>{TrimCharacter(row?.name)}</p>
                    <Checkbox
                      className="custom-checkbox"
                      checked={selectedStudents.some(
                        (student: any) => student.id === row.id
                      )}
                      onClick={() => handleSelectedStudent(row)}
                    />
                  </div>
                ))
              ) : (
                <Lottie
                  animationData={NoData}
                  loop={true}
                  className="relative "
                />
              )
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
              count={filteredStudent?.length ?? 0}
              page={page ? page - 1 : 0}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[]}
            />
          </div>
          <div className="w-[49vh] ml-2">
            <div className="tw-grid !mb-14">
              <FiberSmartRecord className="tw-view-icon" />
              <p className="tw-view-text">Selected Students</p>
            </div>
            {/* {selectedStudents?.length !== 0 && (
              <Button
                onClick={handleClose}
                sx={{ textTransform: "none" }}
                className="tw-button !px-3 !py-[2px] float-end !mb-5"
              >
                <AddLink className="mr-2" /> Link
              </Button>
            )} */}

            {selectedStudents && selectedStudents?.length > 0 ? (
              selectedStudents?.map((row: any, index: number) => (
                <div
                  key={row?.name}
                  className="my-2 flex items-center justify-between bg-[#33dcbd61] shadow-inner rounded-[8px] px-3 py-[9px]  w-full"
                >
                  <p>{TrimCharacter(row?.name)}</p>
                </div>
              ))
            ) : (
              <Lottie
                animationData={NoData}
                loop={true}
                className="relative top-14"
              />
            )}
          </div>
        </>
      </div>
    </>
  );
}
