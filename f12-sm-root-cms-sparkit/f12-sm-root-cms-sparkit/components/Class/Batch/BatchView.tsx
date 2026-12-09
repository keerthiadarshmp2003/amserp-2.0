import { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import {
  BatchViewProps,
  linkedTeacherSubjectList,
} from "@/interface/batch/batch";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  AutoStories,
  CalendarToday,
  CoPresent,
  Collections,
  EscalatorWarning,
  Event,
  Face,
  FileCopy,
  Group,
  House,
  MenuBook,
  PivotTableChart,
  RoomPreferences,
  School,
  ToggleOn,
} from "@mui/icons-material";
import { fetchBatchView } from "@/redux/slice/batch/batchViewSlice";
import RemoteBackButton from "../../RemoteService/RemoteBackButton";
import RemoteModal from "../../RemoteService/RemoteModal";
import BatchForm from "./BatchForm";
import moment from "moment";
import TeacherModal from "./TeacherModal";
import ListLinkedTeachers from "@/network/api/authenticated/batch/ListLinkedTeachers";
import { fetchSubjectList } from "@/redux/slice/subject/subjectListSlice";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import NoticeList from "./Notice/NoticeList";
import AlbumList from "./Album/AlbumList";
import StudyMaterialList from "./StudyMaterial/StudyMaterialList";
import HomeWorkList from "./HomeWork/HomeWorkList";
import ClassWorkList from "./ClassWork/ClassWorkList";
import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import Image from "next/image";
import FileView from "@/components/Utilities/FileView";
import LinkTeacher from "./LinkTeacher/LinkTeacher";
import StudentList from "./Student/StudentList";
import useIsTeacher from "@/components/Utilities/isTeacher";
import { toast } from "react-toastify";

const Menu = [
  { name: "Students", icon: EscalatorWarning, icon2: null },
  { name: "Class Work", icon: AutoStories, icon2: null },
  { name: "Home Work", icon: House, icon2: null },
  { name: "Study Material", icon: MenuBook, icon2: null },
  { name: "Album", icon: Collections, icon2: null },
  { name: "Notice", icon: CoPresent, icon2: null },
  { name: "Link Teacher", icon: School, icon2: null },
  { name: "Time Table", icon: FileCopy, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function BatchView({
  orgId,
  session,
  batchId,
  classId,
  isMain,
}: BatchViewProps) {
  const isTeacher = useIsTeacher();
  const batchDetails = useSelector((state: any) => state.batchStoreView.data);
  const dispatch = useDispatch<any>();
  const status = useSelector((state: any) => state.batchStoreView.status);
  const subject = useSelector((state: any) => state.subjectStoreList.data);
  const [linkedTeacherList, setLinkedTeacherList] = useState([]);
  const [tabs, setTabs] = useState(0);
  const teacherId = session?.teacherId;
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });
  const [modalLinkState, setModalLinkState] = useState<any>({
    isOpen: false,
    title: "",
  });
  const [modalTimeTableViewState, setModalTimeTableViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
  };

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const openLinkTeacher = () => {
    setModalLinkState({
      title: "Teacher Details",
      isOpen: true,
    });
  };

  const handleLinkTeacherClose = () => {
    setModalLinkState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const openBatch = (id: string) => {
    getBatchDetails();
    setModalState({
      title: "Division Details",
      isOpen: true,
      id: id,
    });
  };

  const openTimeTableView = (url: string, t: string) => {
    setModalTimeTableViewState({
      title: t,
      isOpen: true,
      url: url,
    });
  };

  const handleTimeTableCloseView = () => {
    setModalTimeTableViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const getBatchDetails = () => {
    dispatch(fetchBatchView({ session, id: batchId }));
  };

  const getLinkedTeacherList = async () => {
    try {
      const linked = new ListLinkedTeachers(batchId);
      linked.input();
      let adItem = await linked.fetch(session);
      if (adItem.success) {
        const linkedteacherList = adItem.data.map(
          (row: linkedTeacherSubjectList) => ({
            id: row.i,
            teacher: row.n,
            teacherId: row?.ti,
            status: row.im,
            subject: row.s,
            s: row.s,
          })
        );
        setLinkedTeacherList(linkedteacherList);
      }
    } catch (error) {}
  };

  const getSubjectList = () => {
    dispatch(fetchSubjectList({ session, orgId, isActive: true }));
  };

  useEffect(() => {
    let cancelled = false;
    if (batchId) {
      (async () => {
        try {
          const linked = new ListLinkedTeachers(batchId);
          linked.input();
          let adItem = await linked.fetch(session);
          if (!cancelled && adItem.success) {
            const linkedteacherList = adItem.data.map(
              (row: linkedTeacherSubjectList) => ({
                id: row.i,
                teacher: row.n,
                teacherId: row?.ti,
                status: row.im,
                subject: row.s,
                s: row.s,
              })
            );
            setLinkedTeacherList(linkedteacherList);
          }
        } catch (error) {}
      })();
      getBatchDetails();
      getSubjectList();
    }
    return () => {
      cancelled = true;
    };
  }, [batchId]);

  return (
    <div className="tw-view-container rounded-[8px]">
      <RemoteBackButton
        title="Division Details"
        handleEdit={isTeacher ? undefined : openBatch}
      />
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px]">
            <Grid sm={12} md={12} item className="!mb-2">
              <Divider />
            </Grid>
            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <RoomPreferences className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Division Name</p>
                <p className="tw-view-text">{batchDetails?.name ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <CalendarToday className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Start Date</p>
                <p className="tw-view-text">
                  {moment(batchDetails?.startDate).format("DD-MM-YYYY") ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <Face className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Class Teacher</p>
                <p className="tw-view-text">
                  {batchDetails?.classTeacherName ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <Event className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">End Date</p>
                <p className="tw-view-text">
                  {moment(batchDetails?.endDate).format("DD-MM-YYYY") ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <ToggleOn className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Status</p>
                <p className="tw-view-text">
                  {batchDetails.status ? "Active" : "Inactive"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={2} md={3} item className="tw-grid">
              <Group className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Max No. of Students</p>
                <p className="tw-view-text">
                  {batchDetails?.maxNumberStudent ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={6} md={6} item className="tw-grid">
              <Group className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Class Name</p>
                <p className="tw-view-text">
                  {batchDetails?.className ?? "--"}
                </p>
              </div>
            </Grid>

            <Grid xs={12} sm={12} md={12}>
              <Box sx={{ width: "100%" }}>
                <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                  <Tabs
                    value={tabs}
                    onChange={handleTabChange}
                    TabIndicatorProps={{
                      sx: {
                        backgroundColor: "#0d9c82",
                      },
                    }}
                    variant="scrollable"
                    scrollButtons
                    aria-label="visible arrows tabs example"
                  >
                    {Menu?.map((row: any, index: number) => {
                      const Icon = row.icon;
                      if (
                        isTeacher &&
                        batchDetails?.classTeacherId !== teacherId &&
                        row?.name === "Link Teacher"
                      ) {
                        return null;
                      }
                      return (
                        <Tab
                          key={index}
                          sx={{
                            textTransform: "none",
                            color: tabs === index ? "#0d9c82" : "black",
                            "&.Mui-selected": {
                              color: "#0d9c82",
                            },
                            paddingBottom: "0px",
                          }}
                          label={
                            <CustomTabLabel
                              icon2={Icon ? <Icon /> : null}
                              label={row?.name}
                            />
                          }
                          {...a11yProps(index)}
                        />
                      );
                    })}
                  </Tabs>
                </Box>
                <CustomTabs value={tabs} isView={true} index={0}>
                  <StudentList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                    isTeacher={
                      !isTeacher || batchDetails?.classTeacherId === teacherId
                    }
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={1}>
                  <ClassWorkList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={2}>
                  <HomeWorkList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={3}>
                  <StudyMaterialList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={4}>
                  <AlbumList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={5}>
                  <NoticeList
                    classId={classId}
                    divisionId={batchId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                {(!isTeacher || batchDetails?.classTeacherId === teacherId) && (
                  <CustomTabs value={tabs} isView={true} index={6}>
                    <LinkTeacher
                      openLinkTeacher={openLinkTeacher}
                      orgId={orgId}
                      linkedTeacherList={linkedTeacherList}
                      getLinkedTeacherList={getLinkedTeacherList}
                      session={session}
                      subject={subject}
                    />
                  </CustomTabs>
                )}
                <CustomTabs
                  value={tabs}
                  isView={true}
                  index={
                    !isTeacher || batchDetails?.classTeacherId === teacherId
                      ? 7
                      : 6
                  }
                >
                  <Grid item xs={12} sm={3} md={3} className="pt-4 px-2">
                    {batchDetails?.timetableImgUrl &&
                      batchDetails?.timetableImgUrl?.length > 0 && (
                        <div
                          onClick={() =>
                            openTimeTableView(
                              batchDetails?.timetableImgUrl,
                              "Time Table"
                            )
                          }
                          className="flex cursor-pointer flex-col justify-center items-center w-[100px] h-[100px]"
                        >
                          <Image
                            src={"/images/pdf.png"}
                            width={100}
                            height={100}
                            alt="TimeTable"
                          />
                        </div>
                      )}
                    {!batchDetails?.timetableImgUrl &&
                      batchDetails?.timetableImgUrl?.length === 0 && (
                        <p className="tw-view-text-title">Upload Time Table</p>
                      )}
                    {(!isTeacher ||
                      batchDetails?.classTeacherId === teacherId) && (
                      <RemoteImageUpload
                        toast={toast}
                        session={session}
                        url={process.env.APIURL}
                        imageUrl={""}
                        width={"100px"}
                        height={"100px"}
                        handleApi={getBatchDetails}
                        type={"TIMETABLE_DOC"}
                        thumbnail={false}
                        rightPosition={"130px"}
                        referenceId={batchDetails?.id}
                        isPdfOnly={true}
                      />
                    )}
                  </Grid>
                </CustomTabs>
              </Box>
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}
      <RemoteModal
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={`${modalState?.id ? "Update" : "Create"} Division`}
        width={"sm"}
        modalBody={
          <BatchForm
            classId={classId}
            orgId={orgId}
            batchId={batchDetails.id}
            handleClose={handleClose}
            handleLoadApi={() => {
              getBatchDetails();
              getLinkedTeacherList();
            }}
            session={session}
          />
        }
      />
      <RemoteModal
        open={modalLinkState.isOpen}
        handleClose={handleLinkTeacherClose}
        modalTitle={`Link Teacher`}
        width={"sm"}
        modalBody={
          <TeacherModal
            classId={classId}
            orgId={orgId}
            linkedTeacherList={linkedTeacherList}
            teacherId={batchDetails?.ti}
            batchId={batchDetails.id}
            handleClose={handleLinkTeacherClose}
            handleLoadApi={getLinkedTeacherList}
            session={session}
          />
        }
      />

      <RemoteModal
        open={modalTimeTableViewState.isOpen}
        handleClose={handleTimeTableCloseView}
        modalTitle={modalTimeTableViewState.title}
        width={"md"}
        modalBody={<FileView link={modalTimeTableViewState.url} />}
      />
    </div>
  );
}
