import { Alert, Button, Grid } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import DashboardCard from "./DashboardCard";
import DashboardBarChart from "./DashboardBarChart";
import DashboardBirthdayCarousel from "./DashboardBirthdayCarousel";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardView } from "@/redux/slice/dashboard/dashboardViewSlice";
import DashboardAcademic from "./DashboardAcademic";
import useIsTeacher from "../Utilities/isTeacher";
import { getEffectiveRole } from "@/lib/roles";
import { fetchDashboardTeacherView } from "@/redux/slice/dashboard/dashboardTeacherViewSlice";
import DashboardNotification from "./DashboardNotification";
import DashboardShimmer from "./DashboardShimmer";

export default function Dashboard() {
  const { data: session }: any = useSession();
  const router = useRouter();
  const isTeacher = useIsTeacher();
  const isSuperAdmin = getEffectiveRole(session) === "SUPER_ADMIN";
  const [outdatedSummary, setOutdatedSummary] = useState<{
    outdatedCount: number;
    safeUpdateCount: number;
  } | null>(null);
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

  useEffect(() => {
    if (!isSuperAdmin || !session?.accessToken || !process.env.APIURL) return;
    let active = true;
    fetch(`${process.env.APIURL.replace(/\/$/, "")}/user/cms/system-updates/check`, {
      headers: {
        "Content-Type": "application/json",
        authorization: session.accessToken,
      },
    })
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && json?.data?.summary?.outdatedCount > 0) {
          setOutdatedSummary({
            outdatedCount: json.data.summary.outdatedCount,
            safeUpdateCount: json.data.summary.safeUpdateCount ?? 0,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSuperAdmin, session?.accessToken]);

  return (
    <>
      {isSuperAdmin && outdatedSummary && outdatedSummary.outdatedCount > 0 && (
        <Alert
          severity="warning"
          sx={{ mb: 2, alignItems: "center" }}
          action={
            <Button
              color="inherit"
              size="small"
              variant="outlined"
              onClick={() => router.push("/system-updates")}
            >
              Review & Auto-Update
            </Button>
          }
        >
          <strong>Platform Stack Alert:</strong> {outdatedSummary.outdatedCount} outdated package(s)
          detected across your website stacks ({outdatedSummary.safeUpdateCount} safe updates ready).
        </Alert>
      )}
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
