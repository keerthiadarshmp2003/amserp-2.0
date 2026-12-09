import { Download, FiberManualRecord, WarningAmber } from "@mui/icons-material";
import { Autocomplete, Button, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchOnboardingExportView } from "@/redux/slice/onboarding/onboardingExportViewSlice";

const studentData = [
  { id: 0, name: "Select All" },
  {
    id: 1,
    name: "regNo",
  },
  {
    id: 2,
    name: "joiningDate",
  },
  {
    id: 3,
    name: "firstName",
  },
  {
    id: 4,
    name: "middleName",
  },
  {
    id: 5,
    name: "lastName",
  },
  {
    id: 6,
    name: "dob",
  },
  {
    id: 7,
    name: "class",
  },
  {
    id: 8,
    name: "division",
  },
  {
    id: 9,
    name: "gender",
  },
  {
    id: 10,
    name: "blood",
  },
  {
    id: 11,
    name: "birthplace",
  },
  {
    id: 12,
    name: "nationality",
  },
  {
    id: 13,
    name: "mothertongue",
  },
  {
    id: 14,
    name: "feeWaiverCategory",
  },
  {
    id: 15,
    name: "religion",
  },
  {
    id: 16,
    name: "caste",
  },
  {
    id: 17,
    name: "presentAddress",
  },
  {
    id: 18,
    name: "permanentAddress",
  },
  {
    id: 19,
    name: "city",
  },
  {
    id: 20,
    name: "state",
  },
  {
    id: 21,
    name: "pincode",
  },
  {
    id: 22,
    name: "country",
  },
  {
    id: 23,
    name: "phone",
  },
  {
    id: 24,
    name: "mobile",
  },
  {
    id: 25,
    name: "email",
  },
  {
    id: 26,
    name: "rollNo",
  },
  {
    id: 27,
    name: "guardianName",
  },
  {
    id: 28,
    name: "parentPhoneNumber",
  },
  {
    id: 29,
    name: "guardianAddress",
  },
  {
    id: 30,
    name: "guardianCity",
  },
  {
    id: 31,
    name: "guardianState",
  },
  {
    id: 32,
    name: "guardianCountry",
  },
  {
    id: 33,
    name: "guardianEmail",
  },
  {
    id: 34,
    name: "guardianMobile",
  },
  {
    id: 35,
    name: "relation",
  },
  {
    id: 36,
    name: "education",
  },
  {
    id: 37,
    name: "occupation",
  },
  {
    id: 38,
    name: "income",
  },
  {
    id: 39,
    name: "fatherName",
  },
  {
    id: 40,
    name: "fatherMobile",
  },
  {
    id: 41,
    name: "fatherJob",
  },
  {
    id: 42,
    name: "motherName",
  },
  {
    id: 43,
    name: "motherMobile",
  },
  {
    id: 44,
    name: "motherJob",
  },
  {
    id: 45,
    name: "weight",
  },
  {
    id: 46,
    name: "height",
  },
  {
    id: 47,
    name: "complexion",
  },
  {
    id: 48,
    name: "identificationMark",
  },
  {
    id: 49,
    name: "clinicalHistory",
  },
  {
    id: 50,
    name: "allergicHistory",
  },
  {
    id: 51,
    name: "emerContactName",
  },
  {
    id: 52,
    name: "emerContactNumber",
  },
  {
    id: 53,
    name: "house",
  },
  {
    id: 54,
    name: "aadhar",
  },
  {
    id: 55,
    name: "category",
  },
  {
    id: 56,
    name: "schoolName",
  },
  {
    id: 57,
    name: "schoolAddress",
  },
  {
    id: 58,
    name: "qualification",
  },
];

export default function OnBoardingExport({
  session,
  orgId,
}: {
  session: any;
  orgId: string;
}) {
  const dispatch = useDispatch<any>();
  const classes = useSelector((state: any) => state.classStoreList.data);
  const batch = useSelector((state: any) => state.batchStoreList.data);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const [studentField, setStudentField] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [studentOpen, setStudentOpen] = useState(false);
  const [studentTwoOpen, setStudentTwoOpen] = useState(false);
  const [classId, setClassId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [studentId, setStudentId] = useState<any>([]);
  const [studentAllId, setStudentAllId] = useState<any>([]);
  const className = classes
    ? classes?.find((row: any) => row.id === classId)?.className
    : [];
  const divisionName = batch
    ? batch?.find((row: any) => row.id === divisionId)?.name
    : [];

  const handleOnChange = (_event: any, newValue: any) => {
    const selectAllOption = newValue.some((option: any) => option.id === 0);

    if (selectAllOption) {
      if (studentField.length !== studentData.length - 1) {
        setStudentField(studentData.slice(1));
      } else {
        setStudentField([]);
      }
    } else {
      setStudentField(newValue);
    }
  };
  const getStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId,
        divisionId,
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getAllStudentList = () => {
    dispatch(
      fetchStudentList({
        session,
        orgId,
        classId: "",
        divisionId: "",
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({ session, orgId, academicId: session?.academicId })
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

  const getExpotDetails = () => {
    const studentFields = studentField?.map((row: any) => row?.name)?.join(",");
    const studentMappedId = studentId?.map((row: any) => row?.id)?.join(",");
    const studentAllMappedId = studentAllId
      ?.map((row: any) => row?.id)
      ?.join(",");

    dispatch(
      fetchOnboardingExportView({
        session,
        classId,
        divisionId,
        studentId:
          studentMappedId && studentMappedId?.length > 0
            ? studentMappedId
            : studentAllMappedId,
        studentFields,
        className,
        divisionName,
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

  // useEffect(() => {
  //   if (divisionId) {
  //     getStudentList();
  //   }
  // }, [divisionId, search]);

  // useEffect(() => {
  //   if (!classId) {
  //     getAllStudentList();
  //   }
  // }, [search]);

  return (
    <div className="p-5 ">
      <div className="flex justify-normal items-center">
        <div className="border-[1px] overflow-y-scroll  h-[70vh] border-dashed border-[#38897a] bg-[#38897a3b] rounded-[5px]  w-full flex items-center justify-center flex-col ">
          <img
            src="./images/download.svg"
            alt="img"
            className="object-contain w-[180px]"
          />
          <div className="px-4 pr-5 w-full">
            <div className="flex justify-between ">
              <TextField
                name="class"
                variant="outlined"
                select
                label="Class"
                value={classId ?? ""}
                onChange={(e: any) => setClassId(e.target.value)}
                fullWidth
                className="common-export-onboarding-input tw-filter-input"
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
                label="Division"
                value={divisionId ?? ""}
                disabled={!classId}
                onChange={(e: any) => setDivisionId(e.target.value)}
                fullWidth
                className="common-export-onboarding-input !mr-0 tw-filter-input"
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
            </div>

            {/* <Autocomplete
              multiple
              open={studentTwoOpen}
              onOpen={() => {
                setStudentTwoOpen(true);
                setStudentAllId([]);
              }}
              onClose={() => {
                setStudentTwoOpen(false);
              }}
              options={students || []}
              getOptionLabel={(option) => option.name || ""}
              onChange={(_event, newValue) => {
                setStudentId(newValue);
              }}
              value={studentId || null}
              onInputChange={(_event, value) => {
                dispatch(searchforlist(value));
              }}
              disabled={!divisionId}
              filterOptions={(options, { inputValue }) =>
                options.filter((option) =>
                  option.name.toLowerCase().includes(inputValue.toLowerCase())
                )
              }
              renderOption={(props, option) => (
                <li {...props}>
                  <div>
                    <strong>{option.name}</strong>
                    <br />
                    <span>Adm. No: {option.admission}</span>
                  </div>
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  name="student"
                  variant="outlined"
                  label="Student"
                  fullWidth
                  className="common-export-input tw-filter-input"
                  size="small"
                />
              )}
            />
            <div className="flex w-full items-center justify-between mb-3">
              <div className="bg-gray-100 h-[1px] w-full"></div>
              <p className="mx-2">OR</p>
              <div className="bg-gray-100 h-[1px] w-full"></div>
            </div> */}
            {/* <Autocomplete
              options={students || []}
              open={studentOpen}
              multiple
              fullWidth
              onOpen={() => {
                setStudentOpen(true);
                setClassId("");
                setDivisionId("");
                setStudentId([]);
                // getAllStudentList();
              }}
              onClose={() => {
                setStudentOpen(false);
              }}
              getOptionLabel={(option) => option.name || ""}
              onChange={(_event, newValue) => {
                setStudentAllId(newValue);
              }}
              value={studentAllId || null}
              onInputChange={(_event, value) => {
                dispatch(searchforlist(value));
              }}
              // filterOptions={(options, { inputValue }) =>
              //   options.filter((option) =>
              //     option.name.toLowerCase().includes(inputValue.toLowerCase())
              //   )
              // }
              renderOption={(props, option) => (
                <li {...props}>
                  <div>
                    <strong>{option.name}</strong>
                    <br />
                    <span>Adm. No: {option.admission}</span>
                    <br />
                    <span>Class: {option.class}</span>
                    <br />
                    <span>Division: {option.batch ?? "--"}</span>
                  </div>
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  name="student"
                  variant="outlined"
                  label="Student"
                  fullWidth
                  className="common-export-input tw-filter-input "
                  size="small"
                />
              )}
            /> */}
            <div className="flex w-full items-center justify-between">
              <div className="bg-gray-100 h-[1px] mb-4 mt-2 w-full"></div>
            </div>
            <div className="max-h-[200px] overflow-y-scroll overflow-x-hidden pt-2 mb-4">
              <Autocomplete
                options={studentData || []}
                multiple
                fullWidth
                open={open}
                onOpen={() => {
                  setOpen(true);
                }}
                onClose={() => {
                  setOpen(false);
                }}
                disabled={!divisionId}
                getOptionLabel={(option) => option.name || ""}
                onChange={handleOnChange}
                value={studentField || null}
                renderOption={(props, option) => (
                  <li {...props}>
                    <strong>{option.name}</strong>
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    name="student"
                    variant="outlined"
                    label="Field"
                    fullWidth
                    className="common-export-input tw-filter-input "
                    size="small"
                  />
                )}
              />
            </div>
          </div>

          <Button
            sx={{
              textTransform: "none",
            }}
            onClick={getExpotDetails}
            disabled={studentField?.length === 0}
            color="primary"
            className={
              studentField?.length > 0
                ? "bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 rounded-[5px] shadow-sm "
                : "rom-[#03a083] !bg-[#bdbdbd] !text-white"
            }
          >
            <Download className="text-white" /> Download File
          </Button>
          <p className="text-[12px] text-center pt-2 text-gray-700 mb-4">
            You can able to export file by selecting the field
          </p>
        </div>
        <div className="h-full w-full flex items-center justify-center flex-col overflow-y-scroll">
          <div className="mb-2 w-full px-5 flex justify-between items-center">
            <h2 className="text-xl text-left font-semibold flex items-center text-[#039c7f] ">
              <WarningAmber className=" text-[#039c7f] mr-1" /> Instructions
            </h2>
          </div>

          <ul className="list-disc pl-5 space-y-3 text-gray-700">
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                First, select the desired field from the autocomplete options.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                There are many fields available, such as Date of Birth and
                Joining Date, but the system only downloads the data you select,
                including the student&apos;s unique ID.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                Make sure to choose the fields you want.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                Review your selections carefully to ensure you capture all
                necessary information for your records.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                After making your selections, you can proceed to download the
                data in your preferred format.
              </span>
            </li>
            <li className="flex items-start">
              <FiberManualRecord className="text-[#039c7f] mr-2" />
              <span className="text-[14px]">
                If you need to make changes, you can easily go back and adjust
                your selections before finalizing the download.
              </span>
            </li>
          </ul>
        </div>
      </div>{" "}
    </div>
  );
}
