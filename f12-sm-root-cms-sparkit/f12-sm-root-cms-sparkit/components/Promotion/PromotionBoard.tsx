import React, { useEffect, useState } from "react";
import { FiberSmartRecord, Folder } from "@mui/icons-material";
import RemoteSearch from "../RemoteService/RemoteSearch";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  changepage,
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { Checkbox, TablePagination, Tooltip } from "@mui/material";
import Lottie from "@/components/Utilities/LottiePlayer";
import PromotionData from "@/public/Icons/promotion.json";
import RepelRing from "@/public/Icons/repelring-green.json";
import ListLoading from "@/public/Icons/list-loading.json";
import { toast } from "react-toastify";
import { PromotionProps } from "@/interface/promotion/promotion";
import CreatePromotion from "@/network/api/authenticated/promotion/CreatePromotion";
import PromotionCardRight from "./PromotionCard/PromotionCardRight";
import PromotionCardLeft from "./PromotionCard/PromotionCardLeft";
import Correct from "@/public/Icons/correct.json";

export default function PromotionBoard({
  classId,
  divisionId,
  newClassId,
  newDivisionId,
  academicId,
  currentClass,
  currentDivision,
  newClass,
  newDivision,
  orgId,
  session,
}: PromotionProps) {
  const [stage, setStage] = useState("initial");
  const dispatch = useDispatch<any>();
  const rowsPerPage = 50;
  const student = useSelector((state: any) => state.studentStoreList.data);
  const newStudent = useSelector(
    (state: any) => state.studentStoreList.newStudentData
  );
  const page = useSelector((state: any) => state.studentStoreList.page);
  const count = useSelector((state: any) => state.studentStoreList.count);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const status = useSelector((state: any) => state.studentStoreList.status);
  const [selectedStudents, setSelectedStudents] = useState<any>([]);
  const [selectedSubStudents, setSelectedSubStudents] = useState<any>([]);
  const [filteredStudent, setFilteredStudent] = useState(student);
  const checkAll = Boolean(
    student?.length > 0 &&
      student.every((row1: any) =>
        selectedStudents?.some((row2: any) => row1.id === row2.id)
      )
  );
  const [studentsWithSelection, setStudentsWithSelection] = useState(student);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isSuccess, setIsSuccess] = useState(false);
  const isSelected =
    selectedStudents &&
    selectedStudents?.length > 0 &&
    selectedSubStudents &&
    selectedSubStudents?.length > 0 &&
    student &&
    student?.length > 0;

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const handleCheckAll = () => {
    if (!checkAll) {
      setSelectedStudents((prevSelected: any) => {
        const selectedIds = new Set(
          prevSelected.map((student: any) => student.id)
        );
        const newSelections = student.filter(
          (student: any) => !selectedIds.has(student.id)
        );
        return [...prevSelected, ...newSelections];
      });

      setSelectedSubStudents((prevSelected: any) => {
        const selectedIds = new Set(
          prevSelected.map((student: any) => student.id)
        );
        const newSelections = student.filter(
          (student: any) => !selectedIds.has(student.id)
        );
        return [...prevSelected, ...newSelections];
      });
    } else {
      setSelectedStudents([]);
      setSelectedSubStudents([]);
    }
  };

  const handleSelectedStudent = (row: any) => {
    const isChecked = selectedStudents.some(
      (student: any) => student.id === row.id
    );

    if (isChecked) {
      setSelectedStudents(
        selectedStudents.filter((student: any) => student.id !== row.id)
      );
      setSelectedSubStudents(
        selectedSubStudents.filter((student: any) => student.id !== row.id)
      );
    } else {
      setSelectedStudents([...selectedStudents, row]);
      setSelectedSubStudents([...selectedSubStudents, row]);
    }
    classId;
  };

  const getStudentDetails = (isMain: boolean, limit: number | null) => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: isMain ? classId : newClassId,
        divisionId: isMain ? divisionId : newDivisionId,
        guardianId: "",
        limit: limit,
        isMain: isMain,
      })
    );
  };

  const handlePromoteStudent = async () => {
    const studentIs =
      selectedStudents && selectedStudents?.map((row: any) => row.id).join(",");
    if (isSelected) {
      try {
        const api = new CreatePromotion();
        api.input(
          orgId,
          classId,
          newClassId,
          divisionId,
          newDivisionId,
          academicId,
          studentIs
        );

        const res = await api.fetch(session);
        if (res.success) {
          setTimeout(() => {
            setStage("initial");
            setSelectedStudents([]);
            setSelectedSubStudents([]);
            getStudentDetails(false, null);
            getStudentDetails(true, 50);
          }, 1200);
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
          }, 3000);
        } else {
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    }
  };

  useEffect(() => {
    getStudentDetails(true, 50);
  }, [search, page]);

  useEffect(() => {
    getStudentDetails(false, null);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const filtered = student?.filter(
        (row: any) =>
          !selectedStudents?.some((student: any) => student.id === row.id)
      );

      setFilteredStudent(filtered);
    }, 1000);

    return () => clearTimeout(timer);
  }, [student, selectedStudents]);

  useEffect(() => {
    if (stage === "moving") {
      const timer = setTimeout(() => {}, 2000);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  useEffect(() => {
    if (newStudent && newStudent?.length > 0) {
      const mergeTimer = setTimeout(() => {
        setSelectedStudents((prevSelected: any[]) => {
          const mergedData = [...prevSelected];
          newStudent.forEach((item2: any) => {
            if (!prevSelected.some((item1: any) => item1.i === item2.i)) {
              mergedData.push({ ...item2, isOld: true });
            }
          });
          return mergedData;
        });
      }, 0);
      return () => clearTimeout(mergeTimer);
    }
  }, [newStudent]);

  const handleMove = () => {
    if (stage === "initial") {
      setStage("moving");
    } else {
      setStage("initial");
    }
  };

  return (
    <div className=" w-full p-5 min-h-[100vh]">
      <div className=" flex justify-between items-start ">
        {stage === "initial" && (
          <>
            <div className=" relative w-full  overflow-hidden flex-wrap ">
              <div className="flex justify-between items-center ">
                <div className="tw-grid mr-2 ">
                  <FiberSmartRecord className="tw-view-icon" />
                  <p className="tw-view-text font-bold">
                    {currentClass &&
                      currentDivision &&
                      `${currentClass.className} - ${currentDivision.name}`}
                  </p>
                </div>
                <div className="flex !items-center">
                  <RemoteSearch
                    containerClassName=" !min-w-[150px] !w-[200px] mb-4 float-right"
                    functionIn={(value: string) => {
                      dispatch(searchforlist(value));
                    }}
                  />
                  <Tooltip arrow title="Check All">
                    <Checkbox
                      className="custom-checkbox !p-0 !mx-[26px] relataive -top-2"
                      checked={checkAll}
                      onClick={handleCheckAll}
                    />
                  </Tooltip>
                </div>
              </div>
              <div
                style={{
                  height: `${
                    student.length === 1
                      ? (student.length / 2) * 90
                      : (student.length / 2 / 2) * 130
                  }px`,
                }}
                className="overflow-hidden min-h-[60vh] w-full border-[1px] relative  border-dashed border-[#38897a] bg-[#38897a3b] p-4 !container pb-[50px] rounded-[10px] "
              >
                {status !== "loading" ? (
                  student && student?.length > 0 ? (
                    student.map((row: any, index: number) => (
                      <div key={index}>
                        <PromotionCardLeft
                          row={row}
                          handleSelectedStudent={handleSelectedStudent}
                          selectedStudents={selectedStudents}
                          key={index}
                          index={index}
                          isMain={true}
                        />
                      </div>
                    ))
                  ) : (
                    <>
                      <EmptyPlaceHolder />
                    </>
                  )
                ) : (
                  <div className="tw-view-container !bg-transparent items-center">
                    <Lottie
                      animationData={ListLoading}
                      loop={true}
                      className="h-[250px] mt-[5%]"
                    />
                  </div>
                )}
              </div>
              <TablePagination component="div"
                style={{
                  zIndex: 100,
                }}
                className={"tw-pagination "}
                count={count ?? 0}
                page={page ? page - 1 : 0}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[]}
              />
            </div>

            {isSuccess ? (
              <Lottie
                animationData={Correct}
                loop={false}
                className=" w-[120px] h-[120px] relative top-[160px] mx-2"
              />
            ) : (
              <Tooltip
                onClick={() => {
                  isSelected && handleMove();
                  isSelected && handlePromoteStudent();
                }}
                className="mx-4"
                arrow
                title={
                  isSelected
                    ? "Click here to promote students"
                    : "Please select atleast one student"
                }
              >
                <div
                  className={`relative top-[200px] w-[40px] h-[40px] rounded-full   ${
                    isSelected
                      ? "bg-[#039c7f] hover:bg-green-600"
                      : "bg-gray-400 cursor-not-allowed"
                  }`}
                >
                  <Tooltip
                    title={""}
                    className={` w-[40px] h-[40px] z-10  cursor-pointer p-2    `}
                  >
                    <Lottie
                      animationData={PromotionData}
                      loop={true}
                      className={
                        isSelected ? "cursor-pointer" : "!cursor-not-allowed"
                      }
                    />
                  </Tooltip>
                  {isSelected && (
                    <Lottie
                      animationData={RepelRing}
                      loop={true}
                      className="cursor-pointer z-5 w-[97px] h-[99px] absolute -top-[75%] -right-[71%]"
                    />
                  )}
                </div>
              </Tooltip>
            )}
            <div className="relative w-full h-full  flex flex-wrap ">
              <div className="tw-grid !items-center mt-4 ">
                <FiberSmartRecord className="tw-view-icon" />
                <p className="tw-view-text font-bold">
                  {" "}
                  {newClass &&
                    newDivision &&
                    `${newClass.className} - ${newDivision.name}`}
                </p>
              </div>
              {status !== "loading" ? (
                newStudent && newStudent?.length > 0 ? (
                  <div
                    style={{ height: `${(newStudent.length / 2) * 75}px` }}
                    className=" w-full mt-[6px] border-[1px] min-h-[60vh] border-dashed border-[#38897a] bg-[#38897a3b] p-4 !container !pb-[50px]  rounded-[10px] "
                  >
                    {newStudent.map((row: any, index: number) => (
                      <div key={index}>
                        <PromotionCardRight
                          row={row}
                          selectedStudents={selectedStudents}
                          key={index}
                          index={index}
                          updated={false}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className=" w-full mt-[6px] border-[1px] relative min-h-[60vh] border-dashed border-[#38897a] bg-[#38897a3b] p-4 !container  rounded-[10px] h-[50vh] ">
                    <EmptyPlaceHolder />
                  </div>
                )
              ) : (
                <div className=" w-full mt-[6px] border-[1px] relative min-h-[60vh] border-dashed border-[#38897a] bg-[#38897a3b] p-4 !container  rounded-[10px] h-[50vh] ">
                  <div className="tw-view-container !bg-transparent">
                    <Lottie
                      animationData={ListLoading}
                      loop={true}
                      className="h-[250px] mt-[5%]"
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {stage === "moving" && (
          <>
            <div className=" w-full   overflow-hidden flex-wrap  ">
              <div className="flex justify-between items-center  ">
                <div className="tw-grid mr-2 ">
                  <FiberSmartRecord className="tw-view-icon" />
                  <p className="tw-view-text font-bold">
                    {currentClass &&
                      currentDivision &&
                      `${currentClass.className} - ${currentDivision.name}`}
                  </p>
                </div>
                <div className="flex !items-center">
                  <RemoteSearch containerClassName=" !min-w-[150px] !w-[200px] mb-4 float-right" />
                  <Tooltip arrow title="Check All">
                    <Checkbox
                      className="custom-checkbox !p-0 !mx-[26px] relataive -top-2"
                      checked={false}
                      disabled
                    />
                  </Tooltip>
                </div>
              </div>
              <div
                style={{ height: `${(filteredStudent.length / 2) * 130}px` }}
                className=" w-full border-[1px] min-h-[60vh]  border-dashed border-[#38897a] bg-[#38897a3b] p-4  rounded-[10px] "
              >
                {filteredStudent && filteredStudent?.length > 0 ? (
                  filteredStudent.map((row: any, index: number) => (
                    <>
                      <div key={index}>
                        <PromotionCardLeft
                          row={row}
                          handleSelectedStudent={handleSelectedStudent}
                          selectedStudents={selectedStudents}
                          key={index}
                          index={index}
                          isMain={false}
                        />
                      </div>
                    </>
                  ))
                ) : (
                  <>
                    <EmptyPlaceHolder />
                  </>
                )}
              </div>
            </div>
            <Tooltip
              onClick={() => {
                true && handleMove();
              }}
              className="mx-4"
              arrow
              title={""}
            >
              <div className="relative top-[200px] w-[40px] h-[40px]  ">
                <Tooltip
                  title={""}
                  className={` w-[40px] h-[40px] z-10  cursor-pointer  p-2   rounded-full  bg-gray-400 cursor-not-allowed"`}
                >
                  <Lottie
                    animationData={PromotionData}
                    loop={true}
                    className={"!cursor-not-allowed"}
                  />
                </Tooltip>
              </div>
            </Tooltip>
            <div className=" w-full   flex flex-wrap ">
              <div className="tw-grid !items-center mt-4 ">
                <FiberSmartRecord className="tw-view-icon" />
                <p className="tw-view-text font-bold">
                  {newClass &&
                    newDivision &&
                    `${newClass.className} - ${newDivision.name}`}
                </p>
              </div>
              <div
                style={{ height: `${(selectedStudents.length / 2) * 75}px` }}
                className=" w-full mt-[6px] border-[1px] min-h-[60vh] border-dashed border-[#38897a] bg-[#38897a3b] p-4 !container !pb-[50px]  rounded-[10px] "
              >
                {selectedStudents.map((row: any, index: number) => (
                  <div key={index}>
                    <PromotionCardRight
                      row={row}
                      selectedStudents={selectedStudents}
                      key={index}
                      index={index}
                      updated={true}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyPlaceHolder() {
  return (
    <div className="overflow-hidden flex flex-col items-center justify-center h-[300px] bg-transparent text-center p-4 sm:p-6 sm: lg:p-8">
      <img
        src={`${process.env.BASE_URL}/images/no-data.png`}
        alt="No data"
        className="w-[120px] -mt-[40px] mb-6"
      />
      <p className="text-[15px] sm:text-[10px] font-bold text-[#03a083] flex items-center mb-2">
        <span>There is No Data</span>
        <Folder className="inline-block ml-2" />
      </p>
    </div>
  );
}
