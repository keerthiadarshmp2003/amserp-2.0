import { DragDropContext } from "@hello-pangea/dnd";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { BatchList, BatchListKey } from "@/interface/batch/batch";
import EnquiryBoard from "./ShuffleBoard";
import CreateShuffle from "@/network/api/authenticated/stuffle/CreateShuffle";
import { toast } from "react-toastify";
import { Add } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { handleChange } from "@/redux/slice/other/utl/apiChangeSlice";

function createGuidId() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function EnquiryBoardList({
  classId,
  data,
  session,
  orgId,
  handleFilter,
  isAlphaBet,
  order,
  gender,
}: {
  data: BatchListKey[];
  classId: string;
  session: any;
  orgId: string;
  handleFilter: () => void;
  isAlphaBet: boolean;
  order: number;
  gender: string;
}) {
  const dispatch = useDispatch<any>();
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [boardById, setBoardById] = useState<Record<string, any>>({});
  const boardData = useMemo(
    () =>
      (data || []).map((item: any) => ({
        ...boardById[item.id],
        ...item,
      })),
    [data, boardById]
  );
  const setBoardData = useCallback(
    (updater: any) => {
      setBoardById((prevMap) => {
        const current = (data || []).map((item: any) => ({
          ...prevMap[item.id],
          ...item,
        }));
        const nextList =
          typeof updater === "function" ? updater(current) : updater;
        const nextMap: Record<string, any> = { ...prevMap };
        for (const item of nextList || []) {
          if (item && item.id) {
            nextMap[item.id] = item;
          }
        }
        return nextMap;
      });
    },
    [data]
  );
  const [showForm, setShowForm] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(0);
  const [destination, setDestination] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleApi = (callback: any) => {
    callback();
  };

  const handleShuffle = async (
    fromDivision: string,
    toDivision: string,
    studentId: string,
    destinationIndex: number,
    isMulti: boolean
  ) => {
    if (!isMulti) {
      setDestination(destinationIndex);
    }

    if (fromDivision) {
      try {
        const api = new CreateShuffle();
        api.input(orgId, classId, fromDivision, toDivision, studentId);
        const res = await api.fetch(session);
        if (res.success) {
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
          }, 3000);
          if (isMulti) {
            dispatch(handleChange());
          }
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

  const onDragEnd = (re: any) => {
    if (!re.destination) return;

    const studentId = re?.draggableId;
    const sourceBoardIndex = parseInt(re.source.droppableId);
    const destinationBoardIndex = parseInt(re.destination.droppableId);
    const sourceBoardId = boardData[sourceBoardIndex].id;
    const destinationBoardId = boardData[destinationBoardIndex].id;

    const newBoardData = [...boardData];

    const dragItem = newBoardData[sourceBoardIndex].students[re.source.index];

    const sourceStudents = newBoardData[sourceBoardIndex].students.filter(
      (student: any) => student !== undefined
    );
    sourceStudents.splice(re.source.index, 1);
    newBoardData[sourceBoardIndex] = {
      ...newBoardData[sourceBoardIndex],
      students: sourceStudents,
    };

    const destinationStudents = newBoardData[
      destinationBoardIndex
    ].students.filter((student: any) => student !== undefined);
    destinationStudents.splice(re.destination.index, 0, dragItem);
    newBoardData[destinationBoardIndex] = {
      ...newBoardData[destinationBoardIndex],
      students: destinationStudents,
    };

    if (destinationBoardIndex !== sourceBoardIndex) {
      handleShuffle(
        sourceBoardId,
        destinationBoardId,
        studentId,
        destinationBoardIndex,
        false
      );
    }

    setBoardData(newBoardData);
  };

  const onTextAreaKeyPress = (e: any) => {
    if (e.keyCode === 13) {
      //Enter
      const val = e.target.value;
      if (val.length === 0) {
        setShowForm(false);
      } else {
        const boardId = e.target.attributes["data-id"].value;
        const item: any = {
          id: createGuidId(),
          title: val,
          priority: 0,
          chat: 0,
          attachment: 0,
          assignees: [],
        };
        let newBoardData = boardData;
        newBoardData[boardId].items.push(item);
        setBoardData(newBoardData);
        setShowForm(false);
        e.target.value = "";
      }
    }
  };

  return (
    <div className="px-4 flex flex-col w-full  overflow-y-scroll overflow-x-scroll h-[75vh] custom-scrollbar">
      {/* Board columns */}

      {ready && boardData && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex mb-5 h-full ">
            {boardData.map((board: any, bIndex: number) => {
              return (
                <div className="relative" key={bIndex}>
                  <EnquiryBoard
                    key={bIndex}
                    orgId={orgId}
                    session={session}
                    divisionId={board?.id}
                    board={board}
                    classId={classId}
                    setBoardData={setBoardData}
                    bIndex={bIndex}
                    isSuccess={isSuccess}
                    destination={destination}
                    boardData={boardData}
                    handleShuffle={handleShuffle}
                    isAlphaBet={isAlphaBet}
                    order={order}
                    gender={gender}
                  />
                </div>
              );
            })}
            <div
              onClick={handleFilter}
              className="cursor-pointer bg-[#039c802e] min-w-[220px] max-w-[220px] mx-2 h-[40px] rounded-[8px] text-[#3a887a] flex px-3 items-center"
            >
              <Add className=" mr-2" /> Select Divisions
            </div>
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
