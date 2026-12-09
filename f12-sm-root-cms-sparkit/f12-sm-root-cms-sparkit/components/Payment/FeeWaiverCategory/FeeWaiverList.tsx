import RemoteMiniHeader from "@/components/RemoteService/RemoteMiniHeader";
import {
  AttributesTypeProps,
  AttributesType,
} from "@/interface/student/student";
import { useState, useMemo, useEffect } from "react";
import {
  Autorenew,
  Category,
  Delete,
  EditOutlined,
  Save,
} from "@mui/icons-material";
import {
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import moment from "moment";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import RemoteTableInstant from "@/components/RemoteService/RemoteTableInstant";
import {
  changepage,
  fetchSocialList,
  searchforlist,
} from "@/redux/slice/other/socialListSlice";
import { toast } from "react-toastify";
import UpdateSocial from "@/network/api/authenticated/other/social/UpdateSocial";
import CreateSocial from "@/network/api/authenticated/other/social/CreateSocial";
import DeleteSocial from "@/network/api/authenticated/other/social/DeleteSocial";
import RemoteModal from "@/components/RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";

interface SocialAttributes {
  id: number;
  name: string;
  createDate: string;
}

export default function FeeWaiverList({
  orgId,
  session,
}: {
  orgId: string;
  session: any;
}) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const mainType = "feewaiver";
  const social = useSelector((state: any) => state.socialStoreList.data);
  const page = useSelector((state: any) => state.socialStoreList.page);
  const count = useSelector((state: any) => state.socialStoreList.count);
  const search = useSelector((state: any) => state.socialStoreList.search);
  const status = useSelector((state: any) => state.socialStoreList.status);
  const [isClick, setIsClick] = useState(false);
  const [socialTitle, setSocialTitle] = useState<string>("");
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [toggleTextField, setToggleTextField] = useState<boolean>(false);
  const [todayDate] = useState(() => moment().format("DD-MM-YYYY"));
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSocialTitle(e.target.value);
  };



  const handleSave = async (row: any) => {
    setIsClick(true);
    if (!socialTitle) {
      toast.error("Field cannot be empty.");
      setIsClick(false);
      return;
    }
    if (row?.id) {
      try {
        const api = new UpdateSocial(mainType, row?.id);
        api.input(orgId, socialTitle);
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          getSocialList();
          resetForm();
          toast.success(`Feewaiver category updated successfully`);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    } else {
      try {
        const api = new CreateSocial(mainType);
        api.input(orgId, socialTitle);

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          getSocialList();
          resetForm();
          toast.success(`feewaiver category created successfully`);
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
      } catch (error: any) {
        await setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
      }
    }
  };

  const deleteSocial = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: `Are you sure do you want to delete this feewaiver category?`,
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteSocialProcess(id),
    });
  };

  const deleteSocialProcess = async (id: any) => {
    try {
      const posts = new DeleteSocial(mainType, id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getSocialList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the social");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the social");
    }
  };

  const resetForm = () => {
    setSocialTitle("");
    setIsEdit(false);
    setToggleTextField(false);
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getSocialList = () => {
    dispatch(
      fetchSocialList({
        session,
        orgId,
        type: mainType,
        limit: 20,
      })
    );
  };

  useEffect(() => {
    getSocialList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        Icon={Category}
        title={"Feewaiver Category"}
        handleButton={() => setToggleTextField((prev) => !prev)}
        isButton={true}
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        buttonTitle="Add"
        searchTitle=""
      />
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell style={{ width: "300px" }}>
                {"Feewaiver Category"}
              </TableCell>
              {/* <TableCell style={{ width: "300px" }}>{"Group"}</TableCell> */}
              <TableCell>Create Date</TableCell>
              <TableCell>
                Action{" "}
                <Autorenew
                  className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[2%]"
                  onClick={getSocialList}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {toggleTextField && (
              <TableRow>
                <TableCell>{social.length + 1}</TableCell>
                <TableCell>
                  <TextField
                    label={`${"Feewaiver Category"}`}
                    variant="outlined"
                    className="common-input !mt-1"
                    size="small"
                    value={socialTitle}
                    onChange={handleCategoryChange}
                  />
                </TableCell>
                {/* <TableCell>
                  <TextField
                    label={`${"Group"}`}
                    variant="outlined"
                    className="common-input !mt-1"
                    size="small"
                    value={group}
                    onChange={handleGroupChange}
                  />
                </TableCell> */}
                <TableCell>{todayDate}</TableCell>
                <TableCell>
                  <Tooltip arrow title={`Save ${"Feewaiver Category"}`}>
                    {isClick ? (
                      <CircularProgress size="15px" className="mr-2" />
                    ) : (
                      <Save
                        className="tw-edit-button"
                        onClick={isClick ? () => {} : () => handleSave("")}
                      />
                    )}
                  </Tooltip>
                  <Tooltip arrow title={`Delete ${"Feewaiver Category"}`}>
                    <Delete
                      className="tw-delete-button"
                      color="action"
                      onClick={() => setToggleTextField(false)}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
            )}
            {(status !== "loading" && social.length > 0) || toggleTextField ? (
              social.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    {isEdit && currentIndex === index ? (
                      <TextField
                        variant="outlined"
                        className="common-input !mt-1"
                        size="small"
                        value={socialTitle}
                        onChange={handleCategoryChange}
                      />
                    ) : (
                      <p className="py-3">{row.name}</p>
                    )}
                  </TableCell>
                  {/* <TableCell>
                    {isEdit && currentIndex === index ? (
                      <TextField
                        variant="outlined"
                        className="common-input !mt-1"
                        size="small"
                        value={group}
                        onChange={handleGroupChange}
                      />
                    ) : (
                      <p className="py-3">{"--"}</p>
                    )}
                  </TableCell> */}
                  <TableCell>
                    {moment(row.createdDate).format("DD-MM-YYYY")}
                  </TableCell>
                  <TableCell>
                    {isEdit && currentIndex === index ? (
                      isClick ? (
                        <CircularProgress size="15px" className="mr-2" />
                      ) : (
                        <Save
                          className="tw-edit-button"
                          onClick={isClick ? () => {} : () => handleSave(row)}
                        />
                      )
                    ) : (
                      <Tooltip arrow title={`Edit ${"Feewaiver Category"}`}>
                        <EditOutlined
                          className="tw-edit-button"
                          onClick={() => {
                            setCurrentIndex(index);
                            setSocialTitle(row.name);
                            setIsEdit(true);
                          }}
                        />
                      </Tooltip>
                    )}
                    <Tooltip arrow title={`Delete ${"Feewaiver Category"}`}>
                      <Delete
                        className="tw-delete-button"
                        color="action"
                        onClick={() => deleteSocial(row.id)}
                      />
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={getSocialList}
                count={7}
                status={status}
                data={social}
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
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[]}
      />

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
}
