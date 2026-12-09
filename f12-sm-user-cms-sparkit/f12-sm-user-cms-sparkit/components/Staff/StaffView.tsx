import React from "react";
import "tailwindcss/tailwind.css";
import RemoteButton from "../RemoteService/RemoteButton";
import BackupTableIcon from "@mui/icons-material/BackupTable";
import {
  Autorenew,
  BadgeOutlined,
  CardMembership,
  CardMembershipOutlined,
  EmailOutlined,
  EscalatorWarning,
  LocalPhoneOutlined,
  LocationCityOutlined,
  PeopleAltOutlined,
  VerifiedUser,
  VerifiedUserOutlined,
  Visibility,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import RemoteLoading from "../RemoteService/RemoteLoading";
import "react-toastify/dist/ReactToastify.css";
import capitalizeFirstLetter from "../Utilities/CapitalizeFirstLetter";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import {
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import RemoteImageUpload from "../RemoteService/RemoteImageUpload";
import { useRouter } from "next/router";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import { StaffViewProps } from "@/interface/staff/staff";
import Link from "next/link";
import { toast } from "react-toastify";

function StaffView({
  deleteStaff,
  session,
  handleApi,
  studentList,
  count,
  page,
  changepage,
}: StaffViewProps) {
  const staffDetails = useSelector((state: any) => state.staffStoreView.data);
  const status = useSelector((state: any) => state.staffStoreView.status);
  const router = useRouter();
  const dispatch = useDispatch<any>();

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={1} className="rounded-[10px]">
          <Grid
            xs={12}
            sm={12}
            md={12}
            item
            className=" w-full flex items-start mr-2"
          >
            <Grid xs={12} sm={3} md={3} >
              <p className="tw-view-text-title">Profile Image</p>
              <RemoteImageUpload
                toast={toast}
                session={session}
                url={process.env.APIURL}
                imageUrl={
                  staffDetails?.user?.im
                    ? staffDetails?.user?.im
                    : `${process.env.BASE_URL ?? ""}/images/default.jpg`
                }
                width={"100px"}
                height={"100px"}
                handleApi={() =>
                  handleApi(staffDetails?.userId, staffDetails?.id)
                }
                type={"PROFILE_IMAGE"}
                thumbnail={false}
                referenceId={staffDetails.userId}
              />
            </Grid>
            <Grid container spacing={1}>
              <Grid xs={12} sm={6} md={6} item className="tw-grid">
                <PeopleAltOutlined className="text-[#039c80bd]" />
                <div>
                  <p className="tw-view-text-title">Name</p>
                  <p className="tw-view-text">
                    {staffDetails?.user?.n ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} item className="tw-grid">
                <CardMembershipOutlined className="text-[#039c80bd]" />
                <div>
                  <p className="tw-view-text-title">Role</p>
                  <p className="tw-view-text">
                    {" "}
                    {capitalizeFirstLetter(staffDetails?.role?.toString()) ??
                      "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} item className="tw-grid">
                <BadgeOutlined className="text-[#039c80bd]" />
                <div>
                  <p className="tw-view-text-title">Uniquie Id</p>
                  <p className="tw-view-text">
                    {staffDetails?.uniqueId ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} item className="tw-grid">
                <LocalPhoneOutlined className="text-[#039c80bd] " />
                <div>
                  <p className="tw-view-text-title">Phone Number</p>
                  <p className="tw-view-text">
                    {staffDetails?.user?.pn ?? "--"}
                  </p>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} item className="tw-grid">
                <EmailOutlined className="text-[#039c80bd] " />
                <div>
                  <p className="tw-view-text-title">Email</p>
                  <p className="tw-view-text">
                    {staffDetails?.user?.e ?? "--"}
                  </p>
                </div>
              </Grid>
            </Grid>
          </Grid>

          <Grid xs={12} sm={12} md={12} item className="tw-grid  mt-[10px]">
            <LocationCityOutlined className="text-[#039c80bd] " />
            <div>
              <p className="tw-view-text-title">Address</p>
              <p className="tw-view-text">{staffDetails?.user?.a ? staffDetails?.user?.a: "Address not added yet!"}</p>
            </div>
          </Grid>
          {studentList && studentList?.length > 0 && (
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <EscalatorWarning className="text-[#039c80bd] " />
              <div>
                <p className="tw-view-text-title">Student</p>
                <div>
                  <TableContainer>
                    <Table aria-label="customized table">
                      <TableHead>
                        <TableRow>
                          <TableCell>S.No</TableCell>
                          <TableCell>Adm. No</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Gurdian</TableCell>
                          <TableCell>Phone Number</TableCell>
                          <TableCell align={"center"}>
                            Action{" "}
                            <Autorenew
                              className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                              onClick={() =>
                                handleApi(
                                  staffDetails?.userId,
                                  staffDetails?.userId
                                )
                              }
                            />
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {status !== "loading" && studentList.length > 0 ? (
                          studentList.map((row: any, index: number) => (
                            <TableRow key={row.id}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell>{row.admission ?? "--"}</TableCell>
                              <TableCell>{row.name ?? "--"}</TableCell>
                              <TableCell>{row.guardian ?? "--"}</TableCell>
                              <TableCell>
                                {row.guardianPhoneNumber ?? "--"}
                              </TableCell>
                              <TableCell align={"center"}>
                                <Tooltip arrow title="View Student">
                                  <Link href={`/student/form/${row?.id}`}>
                                    <Visibility
                                      className={`tw-view-button`}
                                      color={"action"}
                                    />
                                  </Link>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <RemoteTableInstant
                            handleApi={() =>
                              handleApi(
                                staffDetails?.userId,
                                staffDetails?.userId
                              )
                            }
                            count={7}
                            status={status}
                            data={studentList}
                          />
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <TablePagination component="div"
                    className={"tw-pagination"}
                    count={count ?? 0}
                    page={page ? page - 1 : 0}
                    onPageChange={handleChangePage}
                    rowsPerPage={20}
                    rowsPerPageOptions={[]}
                  />
                </div>
              </div>
            </Grid>
          )}
          <Grid container spacing={3} className="!mt-6">
            <Grid container justifyContent="flex-end">
              {/* <RemoteButton
                // disabled={isClick}
                submit={true}
                isForm={true}
                title="Change Password"
              /> */}
              {/* <RemoteButton
                title="Delete"
                onClick={() => deleteStaff(staffDetails?.id)}
                className="hover:!bg-[#760c1c] !ml-3 !bg-[#d1344c]"
                isForm={true}
              /> */}
            </Grid>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={360} />
      )}
    </div>
  );
}

export default StaffView;
