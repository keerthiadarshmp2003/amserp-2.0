import { BatchListKey } from "@/interface/batch/batch";
import { useEffect, useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import { useSelector } from "react-redux";
import EnquiryCard from "./ShuffleCard";
import { useDispatch } from "react-redux";
import { fetchStudentList } from "@/redux/slice/student/studentListSlice";
import Lottie from "@/components/Utilities/LottiePlayer";
import NoData from "@/public/Icons/nodata.json";
import listLoading from "@/public/Icons/list-loading.json";
//import MiniLoading from "@/public/Icons/minLoading.json";
import Correct from "@/public/Icons/correct.json";
import { Button, Checkbox, MenuItem, TextField } from "@mui/material";
import { motion } from "framer-motion";

const formAnimationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const transition = {
  duration: 0.5,
  type: "spring",
  stiffness: 100,
};

export default function ShuffleBoard({
  board,
  bIndex,
  classId,
  session,
  divisionId,
  orgId,
  setBoardData,
  isSuccess,
  destination,
  boardData,
  handleShuffle,
  isAlphaBet,
  order,
  gender,
}: {
  board: BatchListKey;
  bIndex: number;
  classId: string;
  session: any;
  divisionId: string;
  orgId: string;
  setBoardData: any;
  isSuccess: any;
  destination: number;
  boardData: any;
  handleShuffle: any;
  isAlphaBet: boolean;
  order: number;
  gender: string;
}) {
  const dispatch = useDispatch<any>();
  const change = useSelector((state: any) => state.apiChangeSlice.change);
  const [localStudentData, setLocalStudentData] = useState<any[]>([]);
  const [selectDivisionId, setSelectDivisionId] = useState("");
  const status = useSelector((state: any) => state.studentStoreList.status);
  const [selectionState, setSelectionState] = useState<{
    status: any;
    items: any[];
  }>({ status: undefined, items: [] });
  const selectedStudents =
    selectionState.status === status ? selectionState.items : [];
  const setSelectedStudents = (items: any) =>
    setSelectionState({ status, items });
  const [loading, setLoading] = useState(false);
  const studentData = board?.students ? board?.students : [];
  const selectedStudentIds =
    selectedStudents && selectedStudents?.map((row: any) => row?.id)?.join(",");

  const getStudentList = async () => {
    const result = await dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: classId ?? "",
        divisionId,
        guardianId: "",
        limit: "",
        isMain: true,
        isAlphaBet,
        order,
        gender,
      })
    );

    setBoardData((prevState: any) => {
      const updatedBoardData = prevState.map((row: any) =>
        row.id === divisionId ? { ...row, students: result.payload.data } : row
      );

      const updatedLocalStudents = updatedBoardData.find(
        (row: any) => row.id === divisionId
      )?.students;

      setLocalStudentData(updatedLocalStudents || []);
      return updatedBoardData;
    });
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
  };

  const handleUnselectAll = () => {
    setSelectedStudents([]);
  };

  useEffect(() => {
    getStudentList();
  }, []);

  useEffect(() => {
    getStudentList();
  }, [change, isAlphaBet, order, gender]);

  return (
    <div key={board.name} className="min-w-[220px] max-w-[220px] mx-2 ">
      <Droppable droppableId={bIndex.toString()}>
        {(provided, snapshot) => (
          <div {...provided.droppableProps} ref={provided.innerRef}>
            <div
              className={`bg-gray-100 rounded-md shadow-md
                            flex flex-col relative overflow-hidden 
                            ${snapshot.isDraggingOver && "!bg-[#039c802e]"}`}
            >
              <div className="w-full flex justify-between items-center">
                <div>
                  <span
                    className={`w-full h-1 bg-gradient-to-r 
                          absolute inset-x-0 top-0 from-[#53bfab] to-[#befff3] `}
                  ></span>
                  <h4 className=" p-3 flex  items-center ">
                    <span className="text-[14px] text-gray-600">
                      Division : {board.name}
                    </span>
                  </h4>
                </div>
                <div className="flex">
                  {destination === bIndex && isSuccess && (
                    <Lottie
                      animationData={Correct}
                      loop={false}
                      className="h-[25px]"
                    />
                  )}
                  {studentData && (
                    <Checkbox
                      className={`custom-checkbox !p-0 !mr-[18px]`}
                      checked={
                        studentData.length > 0 &&
                        studentData.every((student: any) =>
                          selectedStudents.some(
                            (selected: any) => selected.id === student.id
                          )
                        )
                      }
                      onClick={() => {
                        if (
                          studentData.length > 0 &&
                          studentData.every((student: any) =>
                            selectedStudents.some(
                              (selected: any) => selected.id === student.id
                            )
                          )
                        ) {
                          setSelectedStudents([]);
                        } else {
                          setSelectedStudents(studentData);
                        }
                      }}
                    />
                  )}
                </div>
              </div>{" "}
              {selectedStudents && selectedStudents?.length > 0 && (
                <motion.div
                  variants={formAnimationVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ ...transition, delay: 0.2 }}
                >
                  <div className="shadow-sm rounded-sm  p-2 pb-3 m-3 mt-0 bg-white z-20 border-[1px]  border-dashed border-[#38897a] ">
                    <p className="text-[9px] !text-[#1f937e]">
                      Select the division to which you want to move all the
                      selected students.
                    </p>
                    <TextField
                      name="Division"
                      variant="outlined"
                      select
                      label="Division"
                      value={selectDivisionId ?? ""}
                      onChange={(e: any) => {
                        setSelectDivisionId(e.target.value);
                      }}
                      fullWidth
                      className=" common-division-input"
                      size="small"
                    >
                      <MenuItem value="">
                        <em className="text-gray-400">Select Division</em>
                      </MenuItem>
                      {boardData
                        ?.filter((row: any) => row.id !== divisionId)
                        .map((row: any, index: number) => (
                          <MenuItem key={index} value={row?.id}>
                            {row?.name}
                          </MenuItem>
                        ))}
                    </TextField>
                    <div className="flex justify-end">
                      <Button
                        className="!h-[25px] !text-white hover:!bg-[#760c1c]  !bg-[#d1344c] !p-1 !py-0"
                        sx={{ textTransform: "none" }}
                        onClick={handleUnselectAll}
                      >
                        Cancel
                      </Button>
                      <Button
                        className={`!h-[25px] !text-white  ${
                          !selectDivisionId
                            ? "!bg-gray-400 !cursor-not-allowed"
                            : "hover:!bg-[#1c7262] !bg-[#28bca2]"
                        } !p-1 !py-0 !ml-2`}
                        sx={{ textTransform: "none" }}
                        onClick={() => {
                          if (divisionId) {
                            handleShuffle(
                              divisionId,
                              selectDivisionId,
                              selectedStudentIds,
                              "",
                              true
                            );

                            setLoading(true);
                            setTimeout(() => {
                              setLoading(false);
                            }, 3000);
                          }
                        }}
                      >
                        {loading ? (
                          <div role="status">
                            <svg
                              aria-hidden="true"
                              className="w-5 h-5 text-gray-200 animate-spin dark:text-gray-600 fill-white"
                              viewBox="0 0 100 101"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                fill="currentColor"
                              />
                              <path
                                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                fill="currentFill"
                              />
                            </svg>
                            <span className="sr-only">Loading...</span>
                          </div>
                        ) : (
                          <>Shuffle</>
                        )}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
              <div
                className="overflow-y-auto overflow-x-hidden h-auto pb-3"
                style={{ maxHeight: "calc(100vh - 240px)" }}
              >
                {status !== "loading" ? (
                  studentData && studentData.length > 0 ? (
                    studentData.map((item: any, iIndex: number) => {
                      return (
                        <EnquiryCard
                          handleSelectedStudent={handleSelectedStudent}
                          selectedStudents={selectedStudents}
                          key={item.id}
                          data={item}
                          index={iIndex}
                        />
                      );
                    })
                  ) : (
                    <>
                      {!snapshot.isDraggingOver && (
                        <div className="bg-white mx-3 rounded-[8px]">
                          <Lottie
                            animationData={NoData}
                            loop={true}
                            className="h-[260px]"
                          />
                        </div>
                      )}
                    </>
                  )
                ) : (
                  <div className="bg-transparent mx-3 rounded-[8px] h-[260px]">
                    <Lottie
                      animationData={listLoading}
                      loop={true}
                      className="h-[200px] mt-7"
                    />
                  </div>
                )}
                {provided.placeholder}
              </div>
            </div>
          </div>
        )}
      </Droppable>
      {/* {isSelectModal && (
        <div className="shadow-lg rounded-md p-4 absolute bg-white top-0 -right-[220px] z-20 border-[1px]  border-dashed border-[#38897a] ">
          <TextField
            name="Division"
            variant="outlined"
            select
            label="Division"
            value={selectDivisionId ?? ""}
            onChange={(e: any) => {
              setSelectDivisionId(e.target.value);
            }}
            className="common-input tw-filter-input"
            size="small"
          >
            <MenuItem value="">
              <em className="text-gray-400">Select Division</em>
            </MenuItem>
            {boardData?.map((row: any, index: number) => (
              <MenuItem key={index} value={row?.id}>
                {row?.name}
              </MenuItem>
            ))}
          </TextField>
        </div>
      )} */}
    </div>
  );
}
