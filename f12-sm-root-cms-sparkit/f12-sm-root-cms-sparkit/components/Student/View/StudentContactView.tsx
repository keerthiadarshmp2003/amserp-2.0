import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  Cake,
  Fingerprint,
  HowToReg,
  MeetingRoom,
  Person,
  RoomPreferences,
  Today,
  Wc,
  PersonPin,
  LocationCity,
  FiberPin,
  Flag,
  Map,
  LocalPhone,
  ContactPhone,
  Email,
  HomeWork,
  Cottage,
} from "@mui/icons-material";

export default function StudentContactView() {
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const status = useSelector((state: any) => state.studentStoreView.status);

  return (
    <div className="tw-view-container rounded-[8px]">
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px]">
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Flag className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Country</p>
                <p className="tw-view-text">
                  {studentDetails?.country ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Map className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">State</p>
                <p className="tw-view-text">{studentDetails?.state ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <LocationCity className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">City</p>
                <p className="tw-view-text">{studentDetails?.city ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <FiberPin className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Pin Code.</p>
                <p className="tw-view-text">
                  {studentDetails?.pinCode ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <LocalPhone className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Phone Number</p>
                <p className="tw-view-text">
                  {studentDetails?.phoneNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <ContactPhone className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Mobile Number</p>
                <p className="tw-view-text">
                  {studentDetails?.mobileNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <Email className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Email</p>
                <p className="tw-view-text">{studentDetails?.email ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <HomeWork className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Present Address</p>
                <p className="tw-view-text">
                  {studentDetails?.presentAddress ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <Cottage className="tw-view-icon" />

              <div>
                <p className="tw-view-text-title">Permanent Address</p>
                <p className="tw-view-text">
                  {studentDetails?.isPermanentAddress
                    ? studentDetails?.presentAddress
                    : studentDetails?.permanentAddress ?? "--"}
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
