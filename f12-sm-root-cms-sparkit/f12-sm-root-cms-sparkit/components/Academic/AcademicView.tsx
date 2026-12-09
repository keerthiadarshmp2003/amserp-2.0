import React from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import { Grid, Tooltip } from "@mui/material";
import { getMonthName } from "../Utilities/getMonth";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";
import {
  CalendarToday,
  Event,
  EventAvailable,
  EventNote,
  PointOfSale,
  Today,
  ToggleOn,
} from "@mui/icons-material";

export default function AcademicView() {
  const academicDetails = useSelector(
    (state: any) => state.academicStoreView.data
  );
  const status = useSelector((state: any) => state.academicStoreView.status);

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <CalendarToday className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Name</p>
              <p className="tw-view-text">{academicDetails?.name ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <EventNote className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Start Date</p>
              <p className="tw-view-text">
                {moment(academicDetails?.startDate).format("DD-MM-YYYY") ??
                  "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <EventAvailable className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">End Date</p>
              <p className="tw-view-text">
                {moment(academicDetails?.endDate).format("DD-MM-YYYY") ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Today className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Start Month</p>
              <p className="tw-view-text">
                {getMonthName(Number(academicDetails?.startMonth)) ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Today className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">End Month</p>
              <p className="tw-view-text">
                {getMonthName(Number(academicDetails?.endMonth)) ?? "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <ToggleOn className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {academicDetails.status ? "Active" : "Inactive"}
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
