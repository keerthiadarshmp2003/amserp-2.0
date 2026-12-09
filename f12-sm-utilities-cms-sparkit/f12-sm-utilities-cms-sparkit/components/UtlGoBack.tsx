import { Button, Tooltip } from "@mui/material";
import { useRouter } from "next/router";
import { EditNoteOutlined } from "@mui/icons-material";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";

interface GoBackProps {
  title: string;
  url?: any;
  handleEdit: () => void;
}

export default function UtlGoBack({ title, handleEdit, url }: GoBackProps) {
  const router = useRouter();
  const goBack = () => {
    {
      url ? router.replace(url) : router.back();
    }
  };

  return (
    <>
      <div className="flex justify-between items-start border-b-1 border-black mb-4">
        <div className="flex flex-col justify-end">
          <p className="text-[22px] text-[#535353] mb-1">{title}</p>
          <p
            onClick={goBack}
            className={`!text-[#039c7f] text-[12px] !rounded-md cursor-pointer underline :!text-[#039c7f] `}
          >
            <KeyboardDoubleArrowLeftIcon onClick={goBack} />
            Go Back
          </p>
        </div>
        {handleEdit && (
          <Tooltip arrow title="Edit">
            <EditNoteOutlined
              onClick={handleEdit}
              className=" !text-[#039c7f] !bg-none cursor-pointer !w-[35px] !h-[35px]"
            />
          </Tooltip>
        )}
      </div>
      {/* <div className="!border-[#0e2e4c23] border-b-[.5px] rounded-md my-2"></div> */}
    </>
  );
}
