import {
  Autorenew,
  CreditCardOff,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import {
  Autocomplete,
  MenuItem,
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
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../../../../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchFineList,
  searchforlist,
} from "@/redux/slice/fine/fineListSlice";
import RemoteModal from "../../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteFine from "@/network/api/authenticated/fine/DeleteFine";
import { toast } from "react-toastify";
import moment from "moment";
import FineForm from "./FineForm";
import RemoteTableInstant from "../../../../RemoteService/RemoteTableInstant";
import useIsTeacher from "../../../../Utilities/isTeacher";
import { CategoryViewProps } from "@/interface/category/category";
import AddIcon from "@mui/icons-material/Add";
import { fetchCategoryList } from "@/redux/slice/category/categoryListSlice";
import { fetchSubCategoryList } from "@/redux/slice/subcategory/subcategoryListSlice";

export default function FineList({
  orgId,
  session,
  categoryId,
}: CategoryViewProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const fine = useSelector((state: any) => state.fineStoreList.data);
  const page = useSelector((state: any) => state.fineStoreList.page);
  const count = useSelector((state: any) => state.fineStoreList.count);
  const search = useSelector((state: any) => state.fineStoreList.search);
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const subcategory =
    useSelector((state: any) => state.subcategoryStoreList.data) || [];
  const status = useSelector((state: any) => state.fineStoreList.status);
  const [isFilter, setIsFilter] = useState(false);
  const [categorySelectId, setCategorySelectId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState<any>([]);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const openFine = () => {
    setModalState({
      title: "Fine Details",
      isOpen: true,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const deleteFine = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this fine?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteFineProcess(id),
    });
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getFineList();
  };

  const deleteFineProcess = async (id: any) => {
    try {
      const posts = new DeleteFine(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getFineList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the fine");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the fine");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getFineList = () => {
    const mappedSubcategoryId =
      subcategoryId && subcategoryId?.map((row: any) => row.id)?.join(",");
    dispatch(
      fetchFineList({
        session,
        orgId,
        categoryId: categoryId ? categoryId : categorySelectId,
        subcategoryId: mappedSubcategoryId,
      })
    );
  };

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getSubCategoryList = () => {
    dispatch(
      fetchSubCategoryList({ session, orgId, categoryId: categorySelectId })
    );
  };

  useEffect(() => {
    getCategoryList();
  }, []);

  useEffect(() => {
    if (categorySelectId) {
      getSubCategoryList();
    }
  }, [categorySelectId]);

  useEffect(() => {
    getFineList();
  }, [search, page]);

  return (
    <>
      <div className={categoryId && "pt-1"}>
        {!categoryId ? (
          <RemoteMiniHeader
            handleSearch={(value: string) => {
              dispatch(searchforlist(value));
            }}
            handleButton={openFine}
            Icon={CreditCardOff}
            isButton={true}
            title="Subcategory Fine"
            buttonTitle="Add"
            searchTitle=""
            filter={isFilter}
            handleFilter={handleFilter}
            handleApplyFilter={handleApplyFilter}
            filterChildren={
              <>
                <TextField
                  name="categoryId"
                  variant="outlined"
                  select
                  label="Catergory"
                  value={categorySelectId}
                  onChange={(e: any) => setCategorySelectId(e.target.value)}
                  fullWidth
                  className="common-input tw-filter-input"
                  size="small"
                >
                  <MenuItem value="">
                    <em className="text-gray-400">Select Catergory</em>
                  </MenuItem>
                  {category?.map((row: any, index: number) => (
                    <MenuItem key={index} value={row.id}>
                      {row.name}
                    </MenuItem>
                  ))}
                </TextField>
                <Autocomplete
                  multiple
                  options={subcategory || []}
                  getOptionLabel={(option: any) => option.name || ""}
                  onChange={(event, value) => setSubcategoryId(value)}
                  value={subcategoryId}
                  disabled={!categorySelectId}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Subcategory "
                      variant="outlined"
                      fullWidth
                      size="small"
                      className="common-input tw-filter-input"
                    />
                  )}
                />
              </>
            }
          />
        ) : (
          <div className=" flex justify-between">
            <p className="mb-2 text-[20px] text-gray-500">Fine List</p>
            <Tooltip title="Add" arrow>
              <AddIcon className="tw-mini-header-button" onClick={openFine} />
            </Tooltip>
          </div>
        )}
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>fee Category</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Fine Type</TableCell>
                <TableCell>Fine Amount</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[45%]"
                    onClick={getFineList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && fine.length > 0 ? (
                fine.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.feeCategory ?? "--"}</TableCell>
                    <TableCell>{row.type ?? "--"}</TableCell>
                    <TableCell>{row.fineType ?? "--"}</TableCell>
                    <TableCell>{row.fineAmount ?? "--"}</TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Delete Fine">
                        <Link href={""} onClick={() => deleteFine(row.id)}>
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </Link>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getFineList}
                  count={8}
                  status={status}
                  data={fine}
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

        <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={`${modalState?.id ? "Update" : "Create"} Fine`}
          width={"sm"}
          modalBody={
            <FineForm
              orgId={orgId}
              categoryId={categoryId}
              handleClose={handleClose}
              handleLoadApi={getFineList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
