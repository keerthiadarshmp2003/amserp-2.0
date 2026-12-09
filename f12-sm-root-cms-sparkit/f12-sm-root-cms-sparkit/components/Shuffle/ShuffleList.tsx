import { MeetingRoom, Shuffle } from "@mui/icons-material";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch } from "react-redux";
import { SubjectListProps } from "@/interface/subject/subject";
import EnquiryBoardList from "./ShuffleBoardList";
import { useSelector } from "react-redux";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { useEffect, useState } from "react";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  MenuItem,
  TextField,
} from "@mui/material";
import { BatchListKey } from "@/interface/batch/batch";
import RemoteNoDataNonList from "../RemoteService/RemoteNoDataNonList";

export default function ShuffleList({ orgId, session }: SubjectListProps) {
  const dispatch = useDispatch<any>();
  const classes = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const [classId, setClassId] = useState("");
  const [open, setOpen] = useState(false);
  const [isFilter, setIsFilter] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState<BatchListKey[]>([]);
  const [isAlphaBet, setIsAlphabet] = useState(false);
  const [order, setOrder] = useState<any>(1);
  const [orderChange, setOrderChange] = useState<any>(1);
  const [gender, setGender] = useState("Female");
  const [genderChange, setGenderChange] = useState("Female");
  const [paddingSelectedDivision, setPassingSelectedDivision] = useState<
    BatchListKey[]
  >([]);
  const batch = useSelector((state: any) => state.batchStoreList.data);

  const handleDivisionChange = (_event: React.SyntheticEvent, value: any) => {
    setSelectedDivision(value);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    setPassingSelectedDivision(selectedDivision);
    setOrder(orderChange);
    setGender(genderChange);
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({
        session,
        orgId,
        academicId: session?.academicId ?? "",
        isWithout: true,
      })
    );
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

  useEffect(() => {
    getClassList();
  }, []);

  useEffect(() => {
    if (classId) {
      getBatchList();
    }
  }, [classId]);

  return (
    <>
      <RemoteMiniHeader
        Icon={Shuffle}
        isButton={false}
        title="Shuffle"
        searchTitle=""
        filter={isFilter}
        FilterIcon={MeetingRoom}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            <div className="mb-4 underline text-[12px] text-gray-800 -mt-3 w-full ml-2">
              <p>Select Class & Division</p>
            </div>
            <TextField
              name="class"
              variant="outlined"
              select
              label="Class"
              value={classId ?? ""}
              onChange={(e: any) => {
                setSelectedDivision([]);
                setPassingSelectedDivision([]);
                setClassId(e.target.value);
              }}
              fullWidth
              className="common-input tw-filter-input"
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
            <Autocomplete
              multiple
              open={open}
              onOpen={() => {
                setOpen(true);
              }}
              onClose={() => {
                setOpen(false);
              }}
              onChange={handleDivisionChange}
              size="small"
              options={batch || []}
              getOptionLabel={(option) => option.name || ""}
              isOptionEqualToValue={(option, value) => option === value}
              value={selectedDivision || null}
              renderInput={(params) => (
                <TextField
                  {...params}
                  name="division"
                  variant="outlined"
                  label="Division"
                  fullWidth
                  className="common-input tw-filter-input "
                  size="small"
                />
              )}
            />
            <div className="mb-4 underline text-[12px] text-gray-800 w-full ml-2">
              <p>Sort Students</p>
            </div>
            <TextField
              name="order"
              variant="outlined"
              select
              label="Order"
              value={orderChange ?? ""}
              onChange={(e: any) => {
                setOrderChange(e.target.value);
              }}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value={0}>
                <em className="text-gray-400">Select Order</em>
              </MenuItem>
              <MenuItem value={1}>A to Z</MenuItem>
              <MenuItem value={-1}>Z to A</MenuItem>
            </TextField>
            <TextField
              name="gender"
              variant="outlined"
              select
              label="Gender"
              disabled={!orderChange}
              value={genderChange ?? ""}
              onChange={(e: any) => {
                setGenderChange(e.target.value);
              }}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select Gender</em>
              </MenuItem>
              <MenuItem value={"Female"}>F to M</MenuItem>
              <MenuItem value={"Male"}>M to F</MenuItem>
            </TextField>
          </>
        }
      />
      <div className="min-h-[75vh] w-full bg-white p-5">
        {paddingSelectedDivision && paddingSelectedDivision?.length > 0 ? (
          <EnquiryBoardList
            orgId={orgId}
            session={session}
            classId={classId}
            data={paddingSelectedDivision}
            handleFilter={handleFilter}
            isAlphaBet={true}
            order={order}
            gender={gender}
          />
        ) : (
          <RemoteNoDataNonList
            title="Please select class and division"
            description="This page currently has no data. Please select the appropriate class and division to view relevant information."
            isButton={true}
            Icon={MeetingRoom}
            handleOpen={handleFilter}
          />
        )}
      </div>
      <div></div>
    </>
  );
}
