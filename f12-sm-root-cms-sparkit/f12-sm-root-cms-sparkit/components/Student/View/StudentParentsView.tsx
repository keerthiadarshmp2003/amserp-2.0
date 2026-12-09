import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  Face,
  Face2,
  Fingerprint,
  HowToReg,
  LocalPhone,
  PersonPin,
  Work,
} from "@mui/icons-material";

export default function StudentParentsView() {
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);

  return (
    <div className="tw-view-container rounded-[8px]">
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px]">
            <Grid xs={12} sm={12} md={12} item>
              <li>
                <p>Father&apos;s Details</p>
              </li>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <Face className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Father&apos;s Name</p>
                <p className="tw-view-text">
                  {studentDetails?.parentsFatherName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <LocalPhone className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">
                  Father&apos;s Mobile Number
                </p>
                <p className="tw-view-text">
                  {studentDetails?.parentsFatherMobileNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <Work className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Father&apos;s Job</p>
                <p className="tw-view-text">
                  {studentDetails?.parentsFatherOccupation ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item>
              <li>
                <p>Mother&apos;s Details</p>
              </li>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <Face2 className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Mother&apos;s Name</p>
                <p className="tw-view-text">
                  {studentDetails?.parentsMotherName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <LocalPhone className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">
                  Mother&apos;s Mobile Number
                </p>
                <p className="tw-view-text">
                  {studentDetails?.parentsMotherMobileNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={3} sm={3} md={3} item className="tw-grid">
              <Work className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Mother&apos;s Job</p>
                <p className="tw-view-text">
                  {studentDetails?.parentsMotherOccupation ?? "--"}
                </p>
              </div>
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}
    </div>
  );
}
