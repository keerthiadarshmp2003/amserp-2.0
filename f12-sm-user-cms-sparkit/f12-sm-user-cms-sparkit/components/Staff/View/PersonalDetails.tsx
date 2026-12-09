import RemoteImageUpload from "@/components/RemoteService/RemoteImageUpload";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import RemoteThumbanailShimmer from "@/components/RemoteService/RemoteThumbanailShimmer";
import { DeleteModal } from "@/interface/modal";
import {
  Add,
  Apartment,
  Bloodtype,
  Cake,
  CalendarMonth,
  Delete,
  DeleteOutlined,
  Edit,
  EditOutlined,
  Fingerprint,
  Flag,
  HowToReg,
  MeetingRoom,
  Person,
  PersonPin,
  Save,
  School,
  Today,
  Translate,
  Wc,
  Work,
} from "@mui/icons-material";
import {
  Autocomplete,
  Badge,
  Chip,
  Divider,
  Grid,
  styled,
  TextField,
  Tooltip,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import QualificationForm from "../Form/QualificationForm";

export default function StaffPersonalDetails({
  session,
  handleApi,
  orgId,
}: any) {
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const [qualificationModalState, setQualificationModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  //   const details = useSelector(
  //     (state: any) => state.studentStoreView.data
  //   );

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

  const openQualificationModal = () => {
    setQualificationModalState({
      title: "Qualification",
      isOpen: true,
      id: "",
    });
  };

  const hideQualificationModal = () => {
    setQualificationModalState({
      title: "Qualification",
      isOpen: false,
      id: "",
    });
  };

  return (
    <div className="tw-view-container rounded-[8px]">
      {true ? (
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
                  imageUrl={""}
                  width={"100px"}
                  height={"100px"}
                  handleApi={handleApi}
                  type={"STUDENT_IMAGE"}
                  thumbnail={false}
                  onClick={() => openFileView("")}
                  referenceId={""}
                />
              </Grid>

              <Grid container spacing={1}>
                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">First Name</p>
                    <p className="tw-view-text">{"First Name"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Person className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Last Name</p>
                    <p className="tw-view-text">{"Last Name"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Fingerprint className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Unique Id</p>
                    <p className="tw-view-text">{"#STAFFID1234"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Cake className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Date of Birth</p>
                    <p className="tw-view-text">{"20-10-2000"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Wc className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Gender</p>
                    <p className="tw-view-text">{"Male"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Bloodtype className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Blood Group</p>
                    <p className="tw-view-text">{"AB+"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Flag className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Nationality</p>
                    <p className="tw-view-text">{"India"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Translate className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Mother Tongue</p>
                    <p className="tw-view-text">{"Malayalam"}</p>
                  </div>
                </Grid>

                <Grid xs={12} sm={4} md={4} item className="tw-grid">
                  <Badge className="tw-view-icon" />
                  <div>
                    <p className="tw-view-text-title">Aadhaar No.</p>
                    <p className="tw-view-text">{"90876765467"}</p>
                  </div>
                </Grid>
              </Grid>
            </Grid>

            {/* <Grid xs={12} sm={12} md={12} item className="!mt-10">
              <Divider textAlign="left">Emergency Contact</Divider>
            </Grid>
            <Grid xs={12} sm={4} md={4} item className="tw-grid">
              <Person className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Name</p>
                <p className="tw-view-text">{"First Name"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={4} item className="tw-grid">
              <Person className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Relationship</p>
                <p className="tw-view-text">{"First Name"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={4} item className="tw-grid">
              <Person className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Contact</p>
                <p className="tw-view-text">{"+919876543210"}</p>
              </div>
            </Grid> */}

            <QualificationTile showAddModal={openQualificationModal} />

            <ExperienceTile showAddModal={openQualificationModal} />

            <Grid xs={12} sm={12} md={12} item className="!mt-5">
              <p>Skills</p>
              <Divider></Divider>
            </Grid>
            <Grid xs={12} sm={12} md={12} item>
              <div className="w-full">
                {[
                  {
                    id: "77b61e8b-3297-4f19-8168-b44fc7ba3ce2",
                    teacherId: "9945e1e3-c3b7-49bf-9934-84eafd1c09e0",
                    teacher: "Renjith R M",
                    status: true,
                    subject: [
                      {
                        id: "3c463b5c-3041-4bb4-b814-d5ee2a172edb",
                        name: "Flutter",
                      },
                    ],
                  },
                ]?.map((row: any, index: number) => (
                  <div key={index + row?.teacher} className="flex">
                    <div className="my-1 mr-2 flex  justify-center bg-[#33dcbd61] shadow-inner rounded-[8px] px-3 py-[9px] w-[50px]">
                      <p>{"Skills"}</p>
                    </div>
                    {/* <div className="my-1 mr-2 flex  justify-between bg-[#33dcbd61] shadow-inner rounded-[8px] px-3 py-[9px] !w-[450px]">
                      <p>
                        {row?.teacher} {row?.status && "(Class Teacher)"}
                      </p>
                    </div> */}
                    <div className=" mr-2 items-center flex justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="1.5"
                        stroke="#28bca2"
                        className="size-6"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
                        />
                      </svg>
                    </div>
                    <div className="  mr-2 items-center w-full flex justify-between  ">
                      <CustomAutocomplete
                        handleApi={() => {}}
                        session={session}
                        orgId={orgId}
                        row={row}
                        items={[]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}

      <RemoteModal
        open={qualificationModalState.isOpen}
        handleClose={hideQualificationModal}
        modalTitle={`${qualificationModalState?.id ? "Update" : "Create"} ${
          qualificationModalState.title
        }`}
        width={"sm"}
        modalBody={
          <QualificationForm
            id={""}
            staffId={qualificationModalState.id}
            handleClose={hideQualificationModal}
            handleLoadApi={() => {}}
            session={session}
          />
        }
      />
    </div>
  );
}

const CustomAutocomplete = ({ row, items, session, orgId, handleApi }: any) => {
  const [selectedSubjects, setSelectedSubjects] = useState(row?.subject || []);
  const subjectKey = JSON.stringify(row?.subject || []);
  const [saveOverride, setSaveOverride] = useState<{
    subjectKey: string;
    value: boolean;
  } | null>(null);
  const isSave =
    saveOverride?.subjectKey === subjectKey
      ? saveOverride.value
      : !(row?.subject?.length > 0);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const StyledTextField = styled(TextField)(({ theme }) => ({
    "& .MuiInput-underline:before, & .MuiInput-underline:after": {
      borderBottom: "none",
    },
    "&:hover .MuiInput-underline:before, &:hover .MuiInput-underline:after": {
      borderBottom: "none !important",
    },
    "& .MuiAutocomplete-inputRoot:hover .MuiInput-underline:before": {
      borderBottom: "none !important",
    },
  }));

  const handleChange = (event: any, newValue: any) => {
    setSelectedSubjects(newValue);
  };

  const deleteBatch = () => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this linked teacher and subject?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteBatchProcess(),
    });
  };

  const deleteBatchProcess = async () => {};

  // status handle on mobile app
  const handleLinkTeacherSubject = async () => {};

  return (
    <>
      {isSave ? (
        <Autocomplete
          multiple
          size="small"
          fullWidth
          options={items?.filter(
            (item: any) =>
              !selectedSubjects?.some((subject: any) => subject.id === item.id)
          )}
          value={selectedSubjects}
          onChange={handleChange}
          getOptionLabel={(option: any) => option.name}
          renderInput={(params) => (
            <StyledTextField
              {...params}
              variant="standard"
              placeholder="Select Subjects"
            />
          )}
          renderTags={(value, getTagProps) =>
            value.map((option: any, index: number) => (
              <div key={index + option.name}>
                <Chip
                  label={option.name}
                  {...getTagProps({ index })}
                  style={{
                    backgroundColor: "#33dcbd61",
                    color: "black",
                    borderRadius: 8,
                  }}
                />
              </div>
            ))
          }
        />
      ) : (
        <div className="h-full w-full overflow-y-scroll items-center flex">
          {row?.subject?.map((row: any, index: number) => (
            <div className="h-full flex items-center" key={index + row.name}>
              <Chip
                label={row?.name}
                style={{
                  backgroundColor: "#33dcbd61",
                  color: "black",
                  borderRadius: 8,
                  height: "80%",
                  marginRight: 5,
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center">
        <Tooltip
          arrow
          title={!isLoading && (isSave ? "Save" : "Edit")}
          onClick={
            selectedSubjects.length > 0
              ? () => {
                  if (isSave) {
                    handleLinkTeacherSubject();
                  } else {
                    setSaveOverride({ subjectKey, value: !isSave });
                  }
                }
              : () => {}
          }
        >
          <div className=" !text-[#28bca2] cursor-pointer rounded-[8px] w-[30px] !py-1">
            {isLoading ? (
              <div role="status">
                <svg
                  aria-hidden="true"
                  className="!w-[30px] !h-[30px] text-[#28bca2] animate-spin dark:text-gray-600 fill-[#005343]"
                  viewBox="0 0 100 101"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                    fill="currentColor"
                  />
                  <path
                    d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                    fill="currentFill"
                  />
                </svg>
                <span className="sr-only">Loading...</span>
              </div>
            ) : isSave ? (
              <Save
                className={`!mr-2 tw-view-button !w-[35px] !h-[35px] ${
                  selectedSubjects.length > 0
                    ? "!text-blue-500"
                    : "!text-gray-300"
                }`}
              />
            ) : (
              <EditOutlined className="!mr-2 tw-edit-button !w-[35px] !h-[35px]" />
            )}
          </div>
        </Tooltip>

        {!row?.status ? (
          <Tooltip arrow title="Delete">
            <div onClick={deleteBatch} className={" cursor-pointer"}>
              <DeleteOutlined
                className={`tw-delete-button !w-[35px] !h-[35px]`}
                color={"secondary"}
              />
            </div>
          </Tooltip>
        ) : (
          <Tooltip
            arrow
            title="You don't have permission to delete class teacher"
          >
            <div className={" cursor-pointer"}>
              <DeleteOutlined
                className={`tw-delete-button !w-[35px] !h-[35px] `}
                color={"secondary"}
              />
            </div>
          </Tooltip>
        )}
      </div>

      <RemoteModal
        open={deleteModalState.isOpenDelete}
        modalTitle={deleteModalState.titleDelete}
        modalBody={deleteModalState.body}
        width={"xs"}
        okText={deleteModalState.btnTxt}
        closeText={deleteModalState.cancelTxt}
        handleClose={() =>
          setDeleteModalState({ ...deleteModalState, isOpenDelete: false })
        }
        handleOK={() => deleteModalState.handleSubmit()}
      />
    </>
  );
};

const QualificationTile = ({ showAddModal }: any) => {
  return (
    <>
      <Grid xs={12} sm={12} md={12} item className="!mt-8">
        <div className="flex justify-between">
          <p>Qualifications</p>
          <Tooltip arrow title={`Add`}>
            <Add
              className="!h-[30px] !w-[30px] text-green-500"
              onClick={showAddModal}
            ></Add>
          </Tooltip>
        </div>
        <Divider></Divider>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <School className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">Course</p>
          <p className="tw-view-text">{"Degree"}</p>
        </div>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <CalendarMonth className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">From - To</p>
          <p className="tw-view-text">{"10-5-2007 - 10-5-2008"}</p>
        </div>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <Apartment className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">Institutions</p>
          <p className="tw-view-text">{"Anna university"}</p>
        </div>
      </Grid>{" "}
      <Grid xs={12} sm={3} md={3} item className="tw-grid flex justify-end">
        <div className="pt-4 pr-3">
          <Tooltip arrow title={`Delete`}>
            <EditOutlined
              className="tw-edit-button !w-[35px] !h-[35px]"
              onClick={() => {}}
            />
          </Tooltip>
          <Tooltip arrow title={`Delete`}>
            <DeleteOutlined
              className="tw-delete-button !w-[35px] !h-[35px]"
              color="action"
              onClick={() => {}}
            />
          </Tooltip>
        </div>
      </Grid>{" "}
    </>
  );
};

const ExperienceTile = ({ showAddModal }: any) => {
  return (
    <>
      <Grid xs={12} sm={12} md={12} item className="!mt-8">
        <div className="flex justify-between">
          <p>Experience</p>
          <Tooltip arrow title={`Add`}>
            <Add
              className="!h-[30px] !w-[30px] text-green-500"
              onClick={showAddModal}
            ></Add>
          </Tooltip>
        </div>
        <Divider></Divider>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <Apartment className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">Company</p>
          <p className="tw-view-text">{"Company"}</p>
        </div>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <CalendarMonth className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">From - To</p>
          <p className="tw-view-text">{"22-4-2007 - 24-5-2008"}</p>
        </div>
      </Grid>
      <Grid xs={12} sm={3} md={3} item className="tw-grid">
        <Work className="tw-view-icon" />
        <div>
          <p className="tw-view-text-title">Position</p>
          <p className="tw-view-text">{"Software Engineer"}</p>
        </div>
      </Grid>{" "}
      <Grid xs={12} sm={3} md={3} item className="tw-grid flex justify-end">
        <div className="pt-4 pr-3">
          <Tooltip arrow title={`Delete`}>
            <EditOutlined
              className="tw-edit-button !w-[35px] !h-[35px]"
              onClick={() => {}}
            />
          </Tooltip>
          <Tooltip arrow title={`Delete`}>
            <DeleteOutlined
              className="tw-delete-button !w-[35px] !h-[35px]"
              color="action"
              onClick={() => {}}
            />
          </Tooltip>
        </div>
      </Grid>{" "}
    </>
  );
};
