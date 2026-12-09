import React from "react";
import "tailwindcss/tailwind.css";
import RemoteButton from "../RemoteService/RemoteButton";
import BackupTableIcon from "@mui/icons-material/BackupTable";
import {
  BadgeOutlined,
  CardMembershipOutlined,
  EmailOutlined,
  LocalPhoneOutlined,
  LocationCityOutlined,
  PeopleAltOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import "react-toastify/dist/ReactToastify.css";
import capitalizeFirstLetter from "../Utilities/CapitalizeFirstLetter";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import { Grid } from "@mui/material";

export default function TeacherView({
  deleteTeacher,
}: {
  deleteTeacher: (id: string) => void;
}) {
  const teacherDetails = useSelector((state: any) => state.staffStoreView.data);
  const status = useSelector((state: any) => state.staffStoreView.status);

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <img
              src={`${process.env.BASE_URL ?? ""}/images/default.jpg`}
              alt="img"
              className="w-[70px] rounded-[8px]"
            />
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <PeopleAltOutlined className="text-[#039c80bd]" />
            <div>
              <p className="tw-view-text-title">Name</p>
              <p className="tw-view-text">{teacherDetails?.user?.n ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <CardMembershipOutlined className="text-[#039c80bd]" />
            <div>
              <p className="tw-view-text-title">Role</p>
              <p className="tw-view-text">
                {" "}
                {capitalizeFirstLetter(teacherDetails?.role?.toString()) ??
                  "--"}
              </p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <BadgeOutlined className="text-[#039c80bd]" />
            <div>
              <p className="tw-view-text-title">Uniquie Id</p>
              <p className="tw-view-text">{teacherDetails?.uniqueId ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <LocalPhoneOutlined className="text-[#039c80bd] " />
            <div>
              <p className="tw-view-text-title">Phone Number</p>
              <p className="tw-view-text">{teacherDetails?.user?.pn ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={6} md={6} item className="tw-grid">
            <EmailOutlined className="text-[#039c80bd] " />
            <div>
              <p className="tw-view-text-title">Email</p>
              <p className="tw-view-text">{teacherDetails?.user?.e ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={12} md={12} item className="tw-grid">
            <LocationCityOutlined className="text-[#039c80bd] " />
            <div>
              <p className="tw-view-text-title">Address</p>
              <p className="tw-view-text">{teacherDetails?.user?.a ?? "--"}</p>
            </div>
          </Grid>
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              {/* <RemoteButton
                // disabled={isClick}
                submit={true}
                isForm={true}
                title="Change Password"
              /> */}
              <RemoteButton
                title="Delete"
                onClick={() => deleteTeacher(teacherDetails?.id)}
                className="hover:!bg-[#760c1c] !ml-3 !bg-[#d1344c]"
                isForm={true}
              />
            </Grid>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={360} />
      )}
    </div>
  );
}
