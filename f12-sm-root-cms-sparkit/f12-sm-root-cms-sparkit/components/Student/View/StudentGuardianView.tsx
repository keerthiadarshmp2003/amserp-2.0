import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  SupervisorAccount,
  Handshake,
  School,
  Work,
  AccountBalance,
  HomeWork,
  LocationCity,
  Flag,
  Map,
  LocalPhone,
  ContactPhone,
} from "@mui/icons-material";

export default function StudentGuardianView() {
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
              <SupervisorAccount className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Guardian Name</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Handshake className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Relation</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianRelation ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <School className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Education</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianEducation ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Work className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Occupation</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianOccupation ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <AccountBalance className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Income</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianIncome ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Flag className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Country</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianCountry ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Map className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">State</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianState ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <LocationCity className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">City</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianCity ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <LocalPhone className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Phone Number</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianPhoneNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <ContactPhone className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Mobile Number</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianMobileNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <HomeWork className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Address</p>
                <p className="tw-view-text">
                  {studentDetails?.guardianAddress ?? "--"}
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
