import React, { useEffect, useState } from "react";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import {
  AddHomeWork,
  FiberManualRecord,
  KeyboardDoubleArrowLeft,
  Moving,
  School,
  WarningAmber,
} from "@mui/icons-material";
import { Button, MenuItem, TextField, Tooltip } from "@mui/material";
import { useDispatch } from "react-redux";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { useSelector } from "react-redux";
import { fetchAcademicList } from "@/redux/slice/academic/academicListSlice";
import Lottie from "@/components/Utilities/LottiePlayer";
import PromotionData from "@/public/Icons/promotion.json";
import RepelRing from "@/public/Icons/repelring.json";
import RemoteModal from "../RemoteService/RemoteModal";
import PromotionBoard from "./PromotionBoard";
import Cookies from "js-cookie";
import ClassForm from "../Class/ClassForm";
import { resetView } from "@/redux/slice/class/classViewSlice";
const currentAcademicId = Cookies.get("academicId");

export default function PromotionList({
  orgId,
  session,
}: {
  orgId: string;
  session: any;
}) {
  const dispatch = useDispatch<any>();
  const classes = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const newClasses = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const newBatch = useSelector(
    (state: any) => state.batchStoreList.newDivisionData
  );
  const academic = useSelector((state: any) => state.academicStoreList.data);
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [newClassId, setNewClassId] = useState("");
  const [newDivisionId, setNewDivisionId] = useState("");
  const [academicId, setAcademicId] = useState("");
  const [isMainPage, setIsMainPage] = useState(true);
  const isButtonTrue = classId && divisionId && academicId;
  const currentSelectedClass =
    classes && classes?.find((row: any) => row.id === classId);
  const currentSelecteDivision =
    batch && batch?.find((row: any) => row.id === divisionId);
  const newSelectedClass =
    newClasses && newClasses?.find((row: any) => row.id === newClassId);
  const newSelectedDivision =
    newBatch && newBatch?.find((row: any) => row.id === newDivisionId);
  const [modalClassState, setModalClassState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  const openClass = (id: string) => {
    setModalClassState({
      title: "Class",
      isOpen: true,
      id: id,
    });
  };

  const handleClassClose = () => {
    setModalClassState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const handleReset = () => {
    setAcademicId("");
    setClassId("");
    setDivisionId("");
    setNewClassId("");
    setNewDivisionId("");
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({
        session,
        orgId,
        academicId: currentAcademicId,
        isWithout: true,
      })
    );
  };

  const getNewClasses = () => {
    dispatch(fetchClassList({ session, orgId, academicId: academicId }));
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const getNewBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId: newClassId,
        isMain: false,
        isNewClass: true,
      })
    );
  };

  const getAcademic = () => {
    dispatch(fetchAcademicList({ session, orgId, role: "" }));
  };

  useEffect(() => {
    dispatch(resetView());
    getAcademic();
  }, []);

  useEffect(() => {
    getClassList();
  }, [currentAcademicId]);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  useEffect(() => {
    getNewClasses();
  }, [academicId]);

  useEffect(() => {
    if (newClassId) {
      getNewBatchList();
    }
  }, [newClassId]);

  return (
    <>
      <RemoteMiniHeader Icon={Moving} title="Promotion" searchTitle="" />

      <div className="p-5 min-h-[80vh] bg-white">
        {!isMainPage && (
          <p
            onClick={() => setIsMainPage(true)}
            className={`!text-[#039c7f] text-[12px] !rounded-md cursor-pointer underline :!text-[#039c7f] `}
          >
            <KeyboardDoubleArrowLeft />
            Go Back
          </p>
        )}
        {isMainPage ? (
          <div className="flex justify-normal items-center h-[80vh]">
            <div className="border-[1px] relative overflow-hidden border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px] h-full w-full flex items-center justify-center flex-col ">
              <Tooltip
                arrow
                title="Add class and division"
                className="absolute top-2 right-2 cursor-pointer"
                onClick={() => openClass("")}
              >
                <AddHomeWork className="text-[#039c7f]" />
              </Tooltip>
              <Tooltip
                className="text-center"
                arrow
                title={
                  isButtonTrue
                    ? "Click next button to start promotion"
                    : "Please select current class and division, choose the next academic year for promotion, and select the corresponding class and division to enable the next button."
                }
              >
                <div className="absolute top-[50%] right-[46%] w-[40px] h-[40px]">
                  <Tooltip
                    title={
                      isButtonTrue
                        ? "Click next button to start promotion"
                        : "Please select current class and division, choose the next academic year for promotion, and select the corresponding class and division to enable the next button."
                    }
                    className={`absolute w-[40px] h-[40px] z-10  cursor-pointer bg-[#039c7f] p-2   rounded-full  ${
                      isButtonTrue
                        ? "bg-[#039c7f] "
                        : "bg-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <Lottie
                      animationData={PromotionData}
                      loop={true}
                      className={
                        isButtonTrue ? "cursor-pointer" : "!cursor-not-allowed"
                      }
                    />
                  </Tooltip>
                  {isButtonTrue && (
                    <Lottie
                      animationData={RepelRing}
                      loop={true}
                      className="cursor-pointer z-5  w-[100px] h-[100px]  absolute -top-[75%] -right-[75%]"
                    />
                  )}
                </div>
              </Tooltip>

              <img
                src="./images/growth.svg"
                alt="img"
                className="object-contain w-[150px]"
              />
              <p className="text-[12px] text-center pt-2 text-gray-700 mb-4">
                Select the current class and division, choose the next academic
                year for promotion, and select the corresponding class and
                division.
              </p>
              <div className="w-full flex px-2 justify-between items-start">
                <div className="flex flex-col">
                  <h2 className="text-[18px] text-left font-semibold flex items-center text-[#039c7f] mb-4 ml-2 ">
                    <School className=" text-[#039c7f] mr-1" /> Active Academic
                  </h2>
                  <TextField
                    name="academic"
                    variant="outlined"
                    select
                    label={currentAcademicId ? "" : "Academic"}
                    value={currentAcademicId}
                    disabled
                    onChange={(e: any) => setAcademicId(e.target.value)}
                    fullWidth
                    InputLabelProps={{
                      shrink: !!currentAcademicId,
                    }}
                    className="common-promotion-input tw-filter-input "
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Academics Year</em>
                    </MenuItem>
                    {academic?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row.id}>
                        {row.startYear}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    name="class"
                    variant="outlined"
                    select
                    label={!classId ? "Class" : ""}
                    value={classId ?? ""}
                    InputLabelProps={{
                      shrink: !!classId,
                    }}
                    onChange={(e: any) => setClassId(e.target.value)}
                    fullWidth
                    className="common-promotion-input tw-filter-input "
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Class</em>
                    </MenuItem>
                    {classes?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.className}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    name="division"
                    variant="outlined"
                    select
                    value={divisionId ?? ""}
                    label={!divisionId ? "Division" : ""}
                    InputLabelProps={{
                      shrink: !!divisionId,
                    }}
                    disabled={classId ? false : true}
                    onChange={(e: any) => setDivisionId(e.target.value)}
                    fullWidth
                    className={`common-promotion-input tw-filter-input ${
                      !classId && "!cursor-not-allowed"
                    }`}
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Division</em>
                    </MenuItem>
                    {batch?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    onClick={handleReset}
                    className="!text-white !bg-[#039c7f] hover:!bg-[#1c6356] "
                    sx={{
                      textTransform: "none",
                    }}
                  >
                    Reset
                  </Button>
                </div>
                <div className="flex flex-col">
                  <h2 className="text-[18px] text-left font-semibold flex items-center text-[#039c7f] mb-4 ml-2 ">
                    <School className=" text-[#039c7f] mr-1" /> New Academic
                  </h2>
                  <TextField
                    name="academic"
                    variant="outlined"
                    select
                    value={academicId ?? ""}
                    label={!academicId ? "Academic" : ""}
                    InputLabelProps={{
                      shrink: !!academicId,
                    }}
                    onChange={(e: any) => setAcademicId(e.target.value)}
                    fullWidth
                    className="common-promotion-input tw-filter-input "
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Academics Year</em>
                    </MenuItem>
                    {academic
                      ?.filter((row: any) => row.id !== currentAcademicId)
                      .map((row: any, index: number) => (
                        <MenuItem key={index} value={row.id}>
                          {row.startYear}
                        </MenuItem>
                      ))}
                  </TextField>
                  <TextField
                    name="class"
                    variant="outlined"
                    select
                    label={!newClassId ? "Class" : ""}
                    InputLabelProps={{
                      shrink: !!newClassId,
                    }}
                    value={newClassId ?? ""}
                    disabled={academicId ? false : true}
                    onChange={(e: any) => setNewClassId(e.target.value)}
                    fullWidth
                    className="common-promotion-input tw-filter-input "
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Class</em>
                    </MenuItem>
                    {newClasses?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.className}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    name="division"
                    variant="outlined"
                    select
                    label={!newDivisionId ? "Division" : ""}
                    InputLabelProps={{
                      shrink: !!newDivisionId,
                    }}
                    value={newDivisionId ?? ""}
                    disabled={newClassId ? false : true}
                    onChange={(e: any) => setNewDivisionId(e.target.value)}
                    fullWidth
                    className="common-promotion-input tw-filter-input"
                    size="small"
                  >
                    <MenuItem value="">
                      <em className="text-gray-400">Select Division</em>
                    </MenuItem>
                    {newBatch?.map((row: any, index: number) => (
                      <MenuItem key={index} value={row?.id}>
                        {row?.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    onClick={() => {
                      isButtonTrue && setIsMainPage(false);
                    }}
                    className={`!text-white ] ${
                      isButtonTrue
                        ? "!bg-[#039c7f] hover:!bg-[#1c6356]"
                        : "!bg-gray-400 !cursor-not-allowed"
                    } `}
                    sx={{
                      textTransform: "none",
                    }}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
            <div className="h-full w-full flex items-center justify-center flex-col overflow-hidden">
              <div className="mb-2 w-full px-5 flex justify-between items-center">
                <h2 className="text-xl text-left font-semibold flex items-center text-[#039c7f] ">
                  <WarningAmber className=" text-[#039c7f] mr-1" /> Instructions
                </h2>
              </div>

              <ul className="list-disc pl-5 space-y-3 text-gray-700">
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    First, select the class and its appropriate division for the
                    current academic year.
                  </span>
                </li>
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    Next, choose the academic year you wish to promote students
                    to, and select the corresponding class and division.
                  </span>
                </li>
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    If the desired class or division isn&apos;t available,
                    create it using the &quot;Add Section&quot; option.
                  </span>
                </li>
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    After selection, you&apos;ll be redirected to a page
                    displaying a list of at least 50 students. If more students
                    are present, you can navigate through the pages.
                  </span>
                </li>
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    You can either select all students or manually choose the
                    ones you want to promote, then click &quot;Promote&quot; to
                    move them to the next class.
                  </span>
                </li>
                <li className="flex items-start">
                  <FiberManualRecord className="text-[#039c7f] mr-2" />
                  <span className="text-[14px]">
                    Please review everything carefully. If something isn&apos;t
                    clear, take a moment to read it again.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <PromotionBoard
            classId={classId}
            divisionId={divisionId}
            newClassId={newClassId}
            academicId={academicId}
            newDivisionId={newDivisionId}
            currentClass={currentSelectedClass}
            currentDivision={currentSelecteDivision}
            newClass={newSelectedClass}
            newDivision={newSelectedDivision}
            orgId={orgId}
            session={session}
          />
        )}
      </div>

      <RemoteModal
        open={modalClassState.isOpen}
        handleClose={handleClassClose}
        modalTitle={`Create Class`}
        width={"sm"}
        modalBody={
          <ClassForm
            orgId={orgId}
            classId={modalClassState.id}
            handleClose={handleClassClose}
            handleLoadApi={getClassList}
            session={session}
          />
        }
      />
    </>
  );
}
