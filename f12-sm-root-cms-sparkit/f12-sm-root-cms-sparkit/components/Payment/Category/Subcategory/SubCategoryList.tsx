import {
  Autorenew,
  DeleteOutlined,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchSubCategoryList,
} from "@/redux/slice/subcategory/subcategoryListSlice";
import { SubCategoryListProps } from "@/interface/subcategory/subcategory";
import RemoteModal from "../../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import DeleteSubCategory from "@/network/api/authenticated/subcategory/DeleteSubCategory";
import { toast } from "react-toastify";
import moment from "moment";
import SubCategoryForm from "./SubCategoryForm";
import {
  fetchSubCategoryView,
  resetView,
} from "@/redux/slice/subcategory/subcategoryViewSlice";
import RemoteTableInstant from "../../../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import AddIcon from "@mui/icons-material/Add";
import capitalizeFirstLetter from "@/components/Utilities/CapitalizeFirstLetter";

export default function SubCategoryList({
  orgId,
  session,
  categoryId,
}: SubCategoryListProps) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreList.data
  );
  const page = useSelector((state: any) => state.subcategoryStoreList.page);
  const count = useSelector((state: any) => state.subcategoryStoreList.count);
  const search = useSelector((state: any) => state.subcategoryStoreList.search);
  const status = useSelector((state: any) => state.subcategoryStoreList.status);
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

  const openSubCategory = (id: string) => {
    getSubCategoryDetails(id);
    setModalState({
      title: "SubCategory Details",
      isOpen: true,
      id: id,
    });
  };

  const handleClose = () => {
    dispatch(resetView());
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const deleteSubCategory = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this subcategory?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteSubCategoryProcess(id),
    });
  };

  const deleteSubCategoryProcess = async (id: any) => {
    try {
      const posts = new DeleteSubCategory(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getSubCategoryList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the subcategory");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the subcategory");
    }
  };

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getSubCategoryList = () => {
    dispatch(fetchSubCategoryList({ session, orgId, categoryId }));
  };

  const getSubCategoryDetails = (id: string) => {
    dispatch(fetchSubCategoryView({ session, id }));
  };

  useEffect(() => {
    dispatch(resetView());
  }, []);

  useEffect(() => {
    getSubCategoryList();
  }, [search, page]);

  return (
    <>
      <div className="pt-1">
        <div className=" flex justify-between">
          <p className="mb-2 text-[20px] text-gray-500">Subcategory List</p>
          <Tooltip title="Add" arrow>
            <AddIcon
              className="tw-mini-header-button"
              onClick={() => openSubCategory("")}
            />
          </Tooltip>
        </div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Fee Category</TableCell>
                <TableCell>Fee Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Created Date</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getSubCategoryList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && subcategory.length > 0 ? (
                subcategory.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.feeCategory ?? "--"}</TableCell>
                    <TableCell>
                      {capitalizeFirstLetter(row.feeType) ?? "--"}
                    </TableCell>
                    <TableCell>{row.amount ?? "--"}</TableCell>
                    <TableCell>
                      {" "}
                      {moment(row?.createdDate).format("DD-MM-YYYY")}
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Subcategory">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => openSubCategory(row.id)}
                        >
                          <EditOutlined className={`tw-edit-button`} />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="View Subcategory">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => {
                            dispatch(resetView());
                            getSubCategoryDetails(row?.id);
                            changePage(
                              `/fee/category/${categoryId}/${row?.id}/`
                            );
                          }}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Subcategory">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => deleteSubCategory(row.id)}
                        >
                          <DeleteOutlined
                            className={`tw-delete-button`}
                            color={"secondary"}
                          />
                        </div>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getSubCategoryList}
                  count={7}
                  status={status}
                  data={subcategory}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Subcategory`}
          width={modalState?.id ? "xs" : "md"}
          modalBody={
            <SubCategoryForm
              categoryId={categoryId}
              orgId={orgId}
              subcategoryId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getSubCategoryList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
