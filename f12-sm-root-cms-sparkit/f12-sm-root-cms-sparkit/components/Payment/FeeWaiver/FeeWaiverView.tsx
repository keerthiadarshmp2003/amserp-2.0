import React from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import moment from "moment";
import { CalendarMonth, Subject } from "@mui/icons-material";

export default function FeeWaiverView() {
  const subjectDetails = useSelector(
    (state: any) => state.subjectStoreView.data
  );
  const status = useSelector((state: any) => state.subjectStoreView.status);

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <FiberSmartRecordIcon className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Code</p>
              <p className="tw-view-text">{subjectDetails?.code ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Subject className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Subject Name</p>
              <p className="tw-view-text">{subjectDetails?.name ?? "--"}</p>
            </div>
          </Grid>

          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text">
                {moment(subjectDetails?.createDate).format("DD-MM-YYYY") ??
                  "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <ToggleOnIcon className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {subjectDetails.status ? "Active" : "Inactive"}
              </p>
            </div>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={140} />
      )}
    </div>
  );
}
