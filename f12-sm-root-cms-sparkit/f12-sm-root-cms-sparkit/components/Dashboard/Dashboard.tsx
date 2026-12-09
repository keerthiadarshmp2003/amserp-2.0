import { Container, Grid } from "@mui/material";
import React, { useEffect } from "react";
import DashboardCard from "./DashboardCard";
import DashboardBarChart from "./DashboardBarChart";
import DashboardBirthdayCarousel from "./DashboardBirthdayCarousel";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardView } from "@/redux/slice/dashboard/dashboardViewSlice";
import DashboardAcademic from "./DashboardAcademic";
import useIsTeacher from "../Utilities/isTeacher";
import { fetchDashboardTeacherView } from "@/redux/slice/dashboard/dashboardTeacherViewSlice";
import DashboardNotification from "./DashboardNotification";
import DashboardShimmer from "./DashboardShimmer";

export default function Dashboard() {
  const { data: session }: any = useSession();
  const isTeacher = useIsTeacher();
  const adminStatus = useSelector(
    (state: any) => state.dashboardStoreView.status
  );
  const teacherStatus = useSelector(
    (state: any) => state.dashboardTeacherStoreView.status
  );
  const adminDashboard = useSelector(
    (state: any) => state.dashboardStoreView.data
  );
  const teacherDashboard = useSelector(
    (state: any) => state.dashboardTeacherStoreView.data
  );
  const dashboard = isTeacher ? teacherDashboard : adminDashboard;
  const status = isTeacher ? teacherStatus : adminStatus;
  const dispatch = useDispatch<any>();

  const getSubjectDetails = () => {
    {
      isTeacher
        ? dispatch(fetchDashboardTeacherView({ session }))
        : dispatch(fetchDashboardView({ session }));
    }
  };

  useEffect(() => {
    getSubjectDetails();
  }, []);

  return (
    <>
      {status !== "loading" ? (
        <div>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={12}>
              <DashboardCard
                studentCount={dashboard?.totalStudent ?? 0}
                staffCount={dashboard?.totatStaff ?? 0}
                classCount={dashboard?.totalClass ?? 0}
                divisionCount={dashboard?.totalDivision ?? 0}
                homeWorkCount={dashboard?.totalHomeWork ?? 0}
                classworkCount={dashboard?.totalClassWork ?? 0}
                notificationCount={dashboard?.totalNotification ?? 0}
              />
            </Grid>
            <Grid item xs={12} sm={isTeacher ? 6 : 9} md={isTeacher ? 6 : 9}>
              <DashboardBarChart attendance={dashboard?.attendance ?? []} />
            </Grid>
            <Grid item xs={12} sm={3} md={3}>
              <Grid item xs={12} sm={12} md={12}>
                <DashboardBirthdayCarousel birthday={dashboard?.birthday} />
                <DashboardAcademic academic={dashboard?.academicYear ?? []} />
              </Grid>
            </Grid>
            {isTeacher && (
              <Grid item xs={12} sm={3} md={3}>
                <DashboardNotification
                  notifications={dashboard?.notificationList}
                />
              </Grid>
            )}
          </Grid>
        </div>
      ) : (
        <DashboardShimmer />
      )}
    </>
  );
}
