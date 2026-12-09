import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Grid, Tooltip } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  ContactPage,
  Face,
  Face2,
  Groups3,
  Height,
  HowToReg,
  LocalPhone,
  MedicalServices,
  MonitorWeight,
  SensorOccupied,
  Work,
} from "@mui/icons-material";

export default function StudentHealthView() {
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
              <Groups3 className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Complexion</p>
                <p className="tw-view-text">
                  {studentDetails?.heathDetailsComplexion ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <MonitorWeight className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Weight (kg)</p>
                <p className="tw-view-text">
                  {studentDetails?.healthWeight ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Height className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Height (cm)</p>
                <p className="tw-view-text">
                  {studentDetails?.healthHeight ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <ContactPage className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Contact Name</p>
                <p className="tw-view-text">
                  {studentDetails?.healthEmergencyNumber ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <LocalPhone className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Contact Number</p>
                <p className="tw-view-text">
                  {studentDetails?.healthEmergencyContact ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <HowToReg className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Mark Of Identity</p>
                <p className="tw-view-text">
                  {studentDetails?.heathMarkOfIdentity ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <MedicalServices className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Clinical History</p>
                <p className="tw-view-text">
                  {studentDetails?.healthClinicHistory ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <SensorOccupied className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Allergic History</p>
                <p className="tw-view-text">
                  {studentDetails?.healthAllergicHistory ?? "--"}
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
