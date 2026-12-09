import { AlternateEmail, CalendarMonth, Call, DataObject, Engineering, Group, Person, Tag } from "@mui/icons-material";
import { Grid } from "@mui/material";

export default function StaffWorkDetails({ session, handleApi }: any) {
  return (
    <div className="tw-view-container rounded-[8px]">
      <Grid container spacing={1} className="rounded-[10px] ">
        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <DataObject className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Branch</p>
            <p className="tw-view-text">{"Techno park"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <CalendarMonth className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Date Of Joining</p>
            <p className="tw-view-text">{"10-12-2022"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Tag className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Employee ID</p>
            <p className="tw-view-text">{"+919876543210"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Call className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Work Mobile</p>
            <p className="tw-view-text">{"+9123456736"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <AlternateEmail className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Work Email</p>
            <p className="tw-view-text">{"work@gmail.com"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Group className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Department </p>
            <p className="tw-view-text">{"Service"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Engineering className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Job Position</p>
            <p className="tw-view-text">{"Consultant"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <AlternateEmail className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Manager</p>
            <p className="tw-view-text">{"Iron Man"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Group className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Employment Status </p>
            <p className="tw-view-text">{"full-time"}</p>
          </div>
        </Grid>
        
      </Grid>
    </div>
  );
}
