import {
  ExpandMore as ChevronDownIcon,
  Add as PlusIcon,
  MoreVert as DotsVerticalIcon,
  AddCircleOutline as PlusCircleIcon,
} from "@mui/icons-material";
import CardItem from "./Kanbanboard/CardItem";
import BoardData from "./Kanbanboard/data.json";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { useEffect, useState, useSyncExternalStore } from "react";

function createGuidId() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function Home() {
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [boardData, setBoardData] = useState(BoardData);
  const [showForm, setShowForm] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(0);

  const onDragEnd = (re: any) => {
    if (!re.destination) return;
    const newBoardData = boardData.map((col: any) => ({
      ...col,
      items: [...col.items],
    }));
    const dragItem =
      newBoardData[parseInt(re.source.droppableId)].items[re.source.index];
    newBoardData[parseInt(re.source.droppableId)].items.splice(
      re.source.index,
      1
    );
    newBoardData[parseInt(re.destination.droppableId)].items.splice(
      re.destination.index,
      0,
      dragItem
    );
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
    <div className="px-4 flex flex-col  overflow-y-scroll overflow-x-scroll custom-scrollbar">
      {/* Board columns */}

      {ready && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex mb-5 h-full ">
            {boardData.map((board: any, bIndex: number) => {
              return (
                <div key={board.name} className="min-w-[230px] mx-2">
                  <Droppable droppableId={bIndex.toString()}>
                    {(provided, snapshot) => (
                      <div {...provided.droppableProps} ref={provided.innerRef}>
                        <div
                          className={`bg-gray-100 rounded-md shadow-md
                            flex flex-col relative overflow-hidden 
                            ${snapshot.isDraggingOver && "!bg-[#039c802e]"}`}
                        >
                          <span
                            className="w-full h-1 bg-gradient-to-r from-[#079f83] to-[#affff0]
                          absolute inset-x-0 top-0"
                          ></span>
                          <h4 className=" p-3 flex justify-between items-center ">
                            <span className="text-[14px] text-gray-600">
                              {board.name}
                            </span>
                          </h4>

                          <div
                            className="overflow-y-auto overflow-x-hidden h-auto pb-3"
                            style={{ maxHeight: "calc(100vh - 290px)" }}
                          >
                            {board.items.length > 0 &&
                              board.items.map((item: any, iIndex: number) => {
                                return (
                                  <CardItem
                                    key={item.id}
                                    data={item}
                                    index={iIndex}
                                  />
                                );
                              })}
                            {provided.placeholder}
                          </div>
                        </div>
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
