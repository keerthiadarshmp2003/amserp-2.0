import {
  Autorenew,
  Category,
  DeleteOutlined,
  EditCalendar,
  EditOutlined,
  Refresh,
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
import RemoteMiniHeader from "../../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchCategoryList,
  searchforlist,
} from "@/redux/slice/category/categoryListSlice";
import { CategoryListProps } from "@/interface/category/category";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteCategory from "@/network/api/authenticated/category/DeleteCategory";
import { toast } from "react-toastify";
import moment from "moment";
import CategoryForm from "./CategoryForm";
import {
  fetchCategoryView,
  resetView,
} from "@/redux/slice/category/categoryViewSlice";
import { getMonthName } from "../../Utilities/getMonth";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import LimitLetter from "@/components/Utilities/LimitLetter";
import { useRouter } from "next/router";

export default function CategoryList({ orgId, session }: CategoryListProps) {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const category = useSelector((state: any) => state.categoryStoreList.data);
  const page = useSelector((state: any) => state.categoryStoreList.page);
  const count = useSelector((state: any) => state.categoryStoreList.count);
  const search = useSelector((state: any) => state.categoryStoreList.search);
  const status = useSelector((state: any) => state.categoryStoreList.status);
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

  const openCategory = (id: string) => {
    getCategoryDetails(id);
    setModalState({
      title: "Category Details",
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

  const deleteCategory = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this category?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteCategoryProcess(id),
    });
  };

  const deleteCategoryProcess = async (id: any) => {
    try {
      const posts = new DeleteCategory(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getCategoryList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the category");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the category");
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

  const getCategoryList = () => {
    dispatch(fetchCategoryList({ session, orgId }));
  };

  const getCategoryDetails = (id: string) => {
    dispatch(fetchCategoryView({ session, id }));
  };

  useEffect(() => {
    getCategoryList();
  }, [search, page]);

  useEffect(() => {
    dispatch(resetView());
  }, []);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openCategory("")}
        Icon={Category}
        isButton={true}
        title="Categories"
        buttonTitle="Add"
        searchTitle=""
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Receipt No. Prefix</TableCell>
                {/* <TableCell>Description</TableCell> */}
                <TableCell>Created Date</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getCategoryList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && category.length > 0 ? (
                category.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name ?? "--"}</TableCell>
                    <TableCell>{row.receiptNumberPrefix ?? "--"}</TableCell>
                    {/* <TableCell>
                      {LimitLetter(row.description, 20) ?? "--"}
                    </TableCell> */}
                    <TableCell>
                      {" "}
                      {moment(row?.createdDate).format("DD-MM-YYYY")}
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Edit Category">
                        <Link href={""} onClick={() => openCategory(row.id)}>
                          <EditOutlined className={`tw-edit-button`} />
                        </Link>
                      </Tooltip>
                      <Tooltip arrow title="View Category">
                        <div
                          className={"cursor-pointer inline"}
                          onClick={() => {
                            dispatch(resetView());
                            changePage(`/fee/category/${row?.id}/`);
                          }}
                        >
                          <Visibility
                            className={`tw-view-button`}
                            color={"action"}
                          />
                        </div>
                      </Tooltip>
                      <Tooltip arrow title="Delete Category">
                        <Link href={""} onClick={() => deleteCategory(row.id)}>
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
                  handleApi={getCategoryList}
                  count={7}
                  status={status}
                  data={category}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Category`}
          width={"sm"}
          modalBody={
            <CategoryForm
              orgId={orgId}
              categoryId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getCategoryList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
