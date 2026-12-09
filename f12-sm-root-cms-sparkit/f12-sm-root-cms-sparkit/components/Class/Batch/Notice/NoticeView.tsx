import React from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import moment from "moment";
import {
  CalendarMonth,
  Check,
  Message,
  Person,
  Warning,
} from "@mui/icons-material";
import capitalizeFirstLetter from "@/components/Utilities/CapitalizeFirstLetter";

export default function NoticeView() {
  const noticeDetails = useSelector((state: any) => state.noticeStoreView.data);
  const status = useSelector((state: any) => state.noticeStoreView.status);

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Warning className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Severity</p>
              <p className="tw-view-text">
                {capitalizeFirstLetter(noticeDetails?.severity) ?? "--"}
              </p>
            </div>
          </Grid>
          {/* <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Check className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {noticeDetails.status ? "Active" : "Inactive"}
              </p>
            </div>
          </Grid> */}
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created By</p>
              <p className="tw-view-text">{noticeDetails?.createdBy ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text">
                {moment(noticeDetails?.createDate).format("DD-MM-YYYY") ?? "--"}
              </p>
            </div>
          </Grid>

          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <Message className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Message</p>
              <p className="tw-view-text">{noticeDetails?.message ?? "--"}</p>
            </div>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={140} />
      )}
    </div>
  );
}
