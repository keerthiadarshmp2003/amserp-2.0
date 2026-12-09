import "tailwindcss/tailwind.css";
import { Grid } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import { CalendarMonth, Subject } from "@mui/icons-material";

export default function KanbanBoardView({ data }: any) {
  return (
    <div className="tw-view-container">
      <Grid container spacing={1} className="rounded-[10px]">
        <Grid container xs={12} sm={9} md={9}>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <FiberSmartRecordIcon className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Code</p>
              <p className="tw-view-text flex items-center">
                {" "}
                <div
                  className={`bg-gradient-to-r
              h-[15px] w-[15px] p-1 mr-1 rounded-[2px] float-end
              ${
                data.priority === 0
                  ? "from-blue-600 to-blue-400"
                  : data.priority === 1
                  ? "from-green-600 to-green-400"
                  : "from-red-600 to-red-400"
              }
              `}
                ></div>
                <p>
                  {data.priority === 0
                    ? "Medium"
                    : data.priority === 1
                    ? "Low"
                    : "High"}
                </p>
              </p>
            </div>
          </Grid>

          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text"> {data?.date}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={3} md={3} item className="tw-grid">
            <ToggleOnIcon className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text"></p>
            </div>
          </Grid>
        </Grid>
      </Grid>
    </div>
  );
}
