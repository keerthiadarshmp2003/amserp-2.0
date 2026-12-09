import { AlternateEmail, CalendarMonth, Call, CurrencyRupee, DataObject, Engineering, Group, Person, Tag } from "@mui/icons-material";
import { Grid } from "@mui/material";

export default function StaffHRSettings({ session, handleApi }: any) {
  return (
    <div className="tw-view-container rounded-[8px]">
      <Grid container spacing={1} className="rounded-[10px] ">
        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <DataObject className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Federal Tax</p>
            <p className="tw-view-text">{"Single"}</p>
          </div>
        </Grid>

        

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <DataObject className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">State Tax</p>
            <p className="tw-view-text">{"CA: Single, Dual Income"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <CalendarMonth className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Next Appraisal Date</p>
            <p className="tw-view-text">{"12-12-2024"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <CurrencyRupee className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Salary</p>
            <p className="tw-view-text">{"30,000 Rs"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <CurrencyRupee className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Bonuses</p>
            <p className="tw-view-text">{"5,000 Rs"}</p>
          </div>
        </Grid>

        <Grid xs={12} sm={4} md={4} item className="tw-grid">
          <Group className="tw-view-icon" />
          <div>
            <p className="tw-view-text-title">Department</p>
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
