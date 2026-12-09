import { LimitWords } from "@/components/Utilities/LimitWords";
import { Divider } from "@mui/material";
import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";

function CardItem({ data, index }: { data: any; index: number }) {
  const [isReadMore, setIsReadMore] = useState(false);
  return (
    <Draggable index={index} draggableId={data.id.toString()}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="bg-white rounded-md p-2 m-3 mt-0 last:mb-0"
        >
          <div className="flex justify-between items-start">
            <h5 className="text-[12px]">{LimitWords(data.title, 3)}</h5>
            <div
              className={`bg-gradient-to-r
              h-[15px] w-[15px] p-1 rounded-[2px] float-end
              ${
                data.priority === 0
                  ? "from-blue-600 to-blue-400"
                  : data.priority === 1
                  ? "from-green-600 to-green-400"
                  : "from-red-600 to-red-400"
              }
              `}
            ></div>
          </div>
          <Divider className="py-1" />
          {isReadMore ? (
            <h5
              className="text-[14px] pt-1 cursor-pointer"
              onClick={() => setIsReadMore(false)}
            >
              {data.title}
            </h5>
          ) : (
            <h5
              className="text-[14px] pt-1 cursor-pointer"
              onClick={() => setIsReadMore(true)}
            >
              {LimitWords(data.title, 8)}
            </h5>
          )}
          <div></div>
        </div>
      )}
    </Draggable>
  );
}

export default CardItem;
