import React from "react";
import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import FiberSmartRecordIcon from "@mui/icons-material/FiberSmartRecord";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import moment from "moment";
import ImageGallery from "react-image-gallery";
import {
  CalendarMonth,
  Check,
  InsertPhoto,
  Person,
  Subtitles,
} from "@mui/icons-material";

export default function AlbumView() {
  const albumDetails = useSelector((state: any) => state.albumStoreView.data);
  const status = useSelector((state: any) => state.albumStoreView.status);

  return (
    <div className="tw-view-container !overflow-x-hidden">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Subtitles className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Title</p>
              <p className="tw-view-text">{albumDetails?.title ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Person className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created By</p>
              <p className="tw-view-text">{albumDetails?.createdBy ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <CalendarMonth className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Created Date</p>
              <p className="tw-view-text">
                {moment(albumDetails?.createdDate).format("DD-MM-YYYY") ?? "--"}
              </p>
            </div>
          </Grid>
          {/* <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <Check className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Status</p>
              <p className="tw-view-text">
                {albumDetails?.status ? "Active" : "Inactive"}
              </p>
            </div>
          </Grid> */}

          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <InsertPhoto className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Images</p>
            </div>
          </Grid>
          <Grid
            xs={12}
            sm={12}
            md={12}
            item
            className="tw-grid"
            justifyContent={"center"}
          >
            <div className="!w-[100%]">
              <ImageGallery items={albumDetails?.images || []} />
            </div>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={430} />
      )}
    </div>
  );
}
