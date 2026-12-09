import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import { Grid, MenuItem, TextField, Tooltip } from "@mui/material";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  Article,
  Bloodtype,
  Cake,
  Category,
  Diversity1,
  Diversity2,
  Fingerprint,
  Flag,
  House,
  HowToReg,
  MeetingRoom,
  Person,
  Place,
  RoomPreferences,
  Stream,
  Today,
  Translate,
  Badge,
  Wc,
  PersonPin,
  AccountCircle,
  Check,
  Edit,
  Close,
} from "@mui/icons-material";
import capitalizeFirstLetter from "../../Utilities/CapitalizeFirstLetter";
import moment from "moment";
import { useEffect, useState } from "react";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import UpdateStudentDivision from "@/network/api/authenticated/student/Update/UpdateStudentDivision";
import { toast } from "react-toastify";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import FileView from "@/components/Utilities/FileView";

export default function StudentPersonalView({ session, handleApi }: any) {
  const studentDetails = useSelector(
    (state: any) => state.studentStoreView.data
  );
  const [divisionOverride, setDivisionOverride] = useState<{
    source: any;
    value: string;
  } | null>(null);
  const selectedDivision =
    divisionOverride !== null && divisionOverride.source === studentDetails
      ? divisionOverride.value
      : (studentDetails?.batch ?? "");
  const division = useSelector((state: any) => state.batchStoreList.data);
  const dispatch = useDispatch<any>();
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
  });
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });
  const status = useSelector((state: any) => state.studentStoreView.status);

  const openDivision = () => {
    setModalState({
      title: "Assign Division",
      isOpen: true,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
    });
  };

  const handleDivision = (e: any) => {
    setDivisionOverride({ source: studentDetails, value: e.target.value });
    updateDivision(e.target.value);
  };

  const openFileView = (url: string) => {
    setModalFileViewState({
      title: "Profile Image",
      isOpen: true,
      url: url,
    });
  };

  const handleFileView = () => {
    setModalFileViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId: "",
        classId: studentDetails?.course,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const updateDivision = async (id: string) => {
    try {
      const division = new UpdateStudentDivision(studentDetails?.id);
      division.input(id);
      let divisionItems = await division.fetch(session);
      if (divisionItems.success) {
        getBatchList();
        handleApi();
        toast.success("Successfully assigned !");
        handleClose();
      } else {
        toast.error("Unable to update the division");
      }
    } catch (error) {
      toast.error("Unable to update the division");
    }
  };

  useEffect(() => {
    if (studentDetails?.course) {
      getBatchList();
    }
  }, [studentDetails?.course]);

  return (
    <div className="tw-view-container rounded-[8px]">
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px] ">
            <Grid
              xs={12}
              sm={12}
              md={12}
              item
              className=" w-full flex items-start"
            >
              <Grid xs={12} sm={4} md={4}>
                <p className="tw-view-text-title">Profile Image</p>
                <RemoteImageUpload
                  toast={toast}
                  session={session}
                  url={process.env.APIURL}
                  imageUrl={studentDetails?.image ? studentDetails?.image : ""}
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_IMAGE"}
                  thumbnail={false}
                  onClick={() => openFileView(studentDetails?.image)}
                  referenceId={studentDetails.id}
                />
              </Grid>
              <Grid container spacing={1}>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">First Name</p>
                    <p className="tw-view-text">
                      {studentDetails?.firstName ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Middle Name</p>
                    <p className="tw-view-text">
                      {studentDetails?.middleName ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Last Name</p>
                    <p className="tw-view-text">
                      {studentDetails?.lastName ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Fingerprint className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Unique Id</p>
                    <p className="tw-view-text">
                      {studentDetails?.uniqueId ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <HowToReg className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Register No.</p>
                    <p className="tw-view-text">
                      {studentDetails?.registerNo ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <PersonPin className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Roll No.</p>
                    <p className="tw-view-text">
                      {studentDetails?.rollNo ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Today className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Joining Date</p>
                    <p className="tw-view-text">
                      {moment(studentDetails?.joiningDate).format(
                        "DD-MM-YYYY"
                      ) ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <MeetingRoom className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Course</p>
                    <p className="tw-view-text">
                      {studentDetails?.courseName ?? "--"}
                    </p>
                  </div>
                </Grid>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Tooltip arrow title="Division">
                    <RoomPreferences className="tw-view-icon" />
                  </Tooltip>
                  <p
                    className={`tw-view-text ${
                      studentDetails?.batchName?.length > 0
                        ? ""
                        : "cursor-pointer underline"
                    }`}
                  >
                    {(studentDetails?.batchName?.length > 0 &&
                      studentDetails?.batchName) ??
                      "⚠️Assign Division"}
                    <Tooltip
                      onClick={openDivision}
                      arrow
                      title="Assign Division"
                    >
                      <Edit className="!w-[20px] cursor-pointer !h-[20px] text-[#039c7f] pb-1" />
                    </Tooltip>
                  </p>
                </Grid>
              </Grid>
            </Grid>

            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Cake className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Date of Birth</p>
                <p className="tw-view-text">{studentDetails?.dob ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Wc className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Gender</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.gender) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Bloodtype className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Blood Group</p>
                <p className="tw-view-text">
                  {studentDetails?.bloodGroup ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Place className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Birth Place</p>
                <p className="tw-view-text">
                  {studentDetails?.birthPlace ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Flag className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Nationality</p>
                <p className="tw-view-text">
                  {studentDetails?.nationality ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Translate className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Mother Tougue</p>
                <p className="tw-view-text">
                  {studentDetails?.motherTougue ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Stream className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Fee Waiver Category</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.feeWaiverCategory) ??
                    "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Diversity1 className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Religion</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.religion) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Diversity2 className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Caste</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.caste) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <House className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">House</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.house) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Category className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Student Category</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(studentDetails?.studentCategory) ??
                    "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              <Badge className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Aadhaar No.</p>
                <p className="tw-view-text">
                  {studentDetails?.aadhaarNo ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={12} md={12} item>
              <p>Submitted Documents</p>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              {!studentDetails?.birthCertificate ? (
                <Close
                  className={`${
                    !studentDetails?.birthCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              ) : (
                <Check
                  className={`${
                    !studentDetails?.birthCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              )}
              <div>
                <p className="tw-view-text-title">Birth Certificate</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              {!studentDetails?.migrationCertificate ? (
                <Close
                  className={`${
                    !studentDetails?.migrationCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              ) : (
                <Check
                  className={`${
                    !studentDetails?.migrationCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              )}
              <div>
                <p className="tw-view-text-title">Migration Certificate</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              {!studentDetails?.casteCertificate ? (
                <Close
                  className={`${
                    !studentDetails?.casteCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              ) : (
                <Check
                  className={`${
                    !studentDetails?.casteCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              )}
              <div>
                <p className="tw-view-text-title">Caste Certificate</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              {!studentDetails?.transferCertificate ? (
                <Close
                  className={`${
                    !studentDetails?.transferCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              ) : (
                <Check
                  className={`${
                    !studentDetails?.transferCertificate && "!text-gray-500"
                  } tw-view-icon`}
                />
              )}
              <div>
                <p className="tw-view-text-title">Transfer Certificate</p>
              </div>
            </Grid>
            <Grid xs={12} sm={3} md={3} item className="tw-grid">
              {!studentDetails?.markList ? (
                <Close
                  className={`${
                    !studentDetails?.markList && "!text-gray-500"
                  } tw-view-icon`}
                />
              ) : (
                <Check
                  className={`${
                    !studentDetails?.markList && "!text-gray-500"
                  } tw-view-icon`}
                />
              )}
              <div>
                <p className="tw-view-text-title">Mark List</p>
              </div>
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}
      <RemoteModal
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={`Assign Division`}
        width={"xs"}
        modalBody={
          <Grid xs={12} sm={12} md={12} item className=" w-full  p-10">
            <Grid xs={12} sm={12} md={12}>
              <TextField
                name="Division"
                variant="outlined"
                select
                label={
                  selectedDivision
                    ? "Division"
                    : "Assign division to this student ⚠️"
                }
                value={selectedDivision}
                onChange={handleDivision}
                fullWidth
                className="common-input division-input"
                size="small"
              >
                <MenuItem value="">
                  <em className="text-gray-400">Select Division</em>
                </MenuItem>
                {division?.map((row: any, index: number) => (
                  <MenuItem key={index} value={row.id}>
                    {row.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        }
      />
      <RemoteModal
        open={modalFileViewState.isOpen}
        handleClose={handleFileView}
        modalTitle={modalFileViewState.title}
        width={"md"}
        modalBody={<FileView link={modalFileViewState.url} />}
      />
    </div>
  );
}
