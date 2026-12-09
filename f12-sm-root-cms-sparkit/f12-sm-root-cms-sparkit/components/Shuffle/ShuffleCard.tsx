import { EscalatorWarning } from "@mui/icons-material";
import { Draggable } from "@hello-pangea/dnd";
import LimitLetter from "../Utilities/LimitLetter";
import { useState } from "react";
import { Checkbox } from "@mui/material";

export default function ShuffleCard({
  data,
  index,
  handleSelectedStudent,
  selectedStudents,
}: {
  data: any;
  index: number;
  handleSelectedStudent: (student: any) => void;
  selectedStudents: any;
}) {
  const [isFullName, setIsFullName] = useState(false);
  const isSelected = selectedStudents.some(
    (student: any) => student.id === data.id
  );

  return (
    <Draggable
      index={index}
      draggableId={data.id.toString()}
      isDragDisabled={isSelected}
    >
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="relative"
        >
          <div
            style={{ marginTop: index === 0 ? 0 : "10px" }}
            className={`bg-white flex items-center justify-between pr-1 z-10 relative rounded-md m-3 last:mb-0 border-2 border-transparent hover:border-green-400 
              ${isSelected && " !bg-gray-300 hover:!border-gray-300"}
              `}
          >
            <div className="flex items-center p-2">
              <EscalatorWarning
                className={`tw-view-icon mr-2 ${isSelected && "!text-black"}`}
              />{" "}
              <div>
                <p
                  className="text-[12px] cursor-pointer"
                  onClick={() => setIsFullName(!isFullName)}
                >
                  {!isFullName ? LimitLetter(data?.name, 15) : data?.name}
                </p>
                <p
                  className={`text-[8px] text-green-800 ${
                    isSelected && "!text-black"
                  }`}
                >
                  Admission number : {data?.admission}
                </p>
              </div>
            </div>
            <Checkbox
              className={`custom-checkbox !p-0 `}
              checked={selectedStudents.some(
                (student: any) => student.id === data.id
              )}
              onClick={() => handleSelectedStudent(data)}
            />
          </div>
          {}
        </div>
      )}
    </Draggable>
  );
}
