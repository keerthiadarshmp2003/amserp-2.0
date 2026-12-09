import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { EscalatorWarning, Visibility } from "@mui/icons-material";
import LimitLetter from "@/components/Utilities/LimitLetter";
import Tooltip, { TooltipProps, tooltipClasses } from "@mui/material/Tooltip";
import { styled } from "@mui/material";
import moment from "moment";

const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#f5f5f9",
    color: "rgba(0, 0, 0, 0.87)",
    maxWidth: 450,
    fontSize: theme.typography.pxToRem(12),
    border: "1px solid #dadde9",
  },
}));

interface PromotionCardRightProps {
  index: number;
  row: any;
  selectedStudents: any[];
  updated: boolean;
}

const PromotionCardRight: React.FC<PromotionCardRightProps> = ({
  index,
  row,
  updated,
  selectedStudents,
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const isOld = !updated || row?.isOld;

  useEffect(() => {
    const updatePosition = () => {
      const vw = window.innerWidth / 100;
      const vh = window.innerHeight / 100;
      const vwRation =
        vw < 13 ? 0 : vw < 15 ? 30 : vw < 17 ? 80 : vw < 22 ? 135 : vw * 13;
      setPosition({
        x: index % 2 === 0 ? -0.5 * vw : 210 + vwRation,
        y: index % 2 === 0 ? 0 + index * -25 : -55 + (index - 1) * -25,
      });
    };

    window.addEventListener("resize", updatePosition);

    updatePosition();
    return () => {
      window.removeEventListener("resize", updatePosition);
    };
  }, [index]);

  return (
    <motion.div
      className={` flex items-center justify-between shadow-inner rounded-[8px] p-3 w-1/2 ${
        isOld ? "bg-white" : "bg-[#039c7f]"
      }`}
      initial={{
        x: !isOld ? -500 : position.x,
        y: !isOld ? index * -50 : position.y,
      }}
      animate={{ x: position.x, y: position.y }}
      transition={{ duration: 0.5, delay: index * 0.04 }}
    >
      <div className="flex items-center ">
        <EscalatorWarning
          className={`tw-view-icon mr-2 ${
            !isOld ? "!text-white" : "!text-[#039c7f]"
          }`}
        />{" "}
        <div>
          <p className={`text-[12px]  ${!isOld ? "text-white" : "text-black"}`}>
            {LimitLetter(row?.name, 8)}
          </p>
          <p
            className={`text-[8px] ${!isOld ? "text-white" : "text-[#039c7f]"}`}
          >
            Adm no : {row?.admission}
          </p>
        </div>
      </div>
      <div>
        <HtmlTooltip
          arrow
          title={
            <div className="p-2">
              <p className="text-[12px]">{row?.name}</p>
              <p className="text-[10px] text-[#039c7f]">
                Admission number : {row?.admission}
              </p>
              <p className="text-[10px] text-[#039c7f]">
                Academic : {moment(row.startYear).format("DD-MM-YYYY") ?? "--"}{" "}
                to {moment(row.endYear).format("DD-MM-YYYY") ?? "--"}
              </p>
              <p className="text-[10px] text-[#039c7f]">
                Class : {row.class ?? "--"} / {row.batch ?? "--"}
              </p>
              <p className="text-[10px] text-[#039c7f]">
                Guardian : {row?.guardian}
              </p>
              <p className="text-[10px] text-[#039c7f]">
                Phone Number : {row?.guardianPhoneNumber}
              </p>
            </div>
          }
        >
          <Visibility className={`tw-view-button`} color={"action"} />
        </HtmlTooltip>
      </div>
    </motion.div>
  );
};

export default PromotionCardRight;
