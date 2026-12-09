import {
  Autorenew,
  ContentCut,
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
  fetchFeewaiverList,
  searchforlist,
} from "@/redux/slice/feewaiver/feewaiverListSlice";
import { FeewaiverListProps } from "@/interface/feewaiver/feewaiver";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import Link from "next/link";
import DeleteFeewaiver from "@/network/api/authenticated/feewaiver/DeleteFeeWaiver";
import { toast } from "react-toastify";
import moment from "moment";
import FeeWaiverForm from "./FeeWaiverForm";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import useIsTeacher from "../../Utilities/isTeacher";

export default function FeeWaiverList({ orgId, session }: FeewaiverListProps) {
  const dispatch = useDispatch<any>();
  const isTeacher = useIsTeacher();
  const rowsPerPage = 20;
  const feewaiver = useSelector((state: any) => state.feewaiverStoreList.data);
  const page = useSelector((state: any) => state.feewaiverStoreList.page);
  const count = useSelector((state: any) => state.feewaiverStoreList.count);
  const search = useSelector((state: any) => state.feewaiverStoreList.search);
  const status = useSelector((state: any) => state.feewaiverStoreList.status);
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

  const openFeewaiver = (id: string) => {
    setModalState({
      title: "Feewaiver Details",
      isOpen: true,
      id: id,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const deleteFeewaiver = (id: any) => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this feewaiver?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteFeewaiverProcess(id),
    });
  };

  const deleteFeewaiverProcess = async (id: any) => {
    try {
      const posts = new DeleteFeewaiver(id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        getFeewaiverList();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the feewaiver");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the feewaiver");
    }
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getFeewaiverList = () => {
    dispatch(fetchFeewaiverList({ session, orgId }));
  };

  useEffect(() => {
    getFeewaiverList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        handleButton={() => openFeewaiver("")}
        Icon={ContentCut}
        isButton={!isTeacher}
        // handleRefresh={getFeewaiverList}
        title="Feewaiver"
        buttonTitle="Add"
        searchTitle=""
      />
      <div>
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Fee Subcategory</TableCell>
                <TableCell>Exemption / Deduction</TableCell>
                <TableCell>Category / Gender</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Deduction</TableCell>
                <TableCell align={"center"}>
                  Action{" "}
                  <Autorenew
                    className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                    onClick={getFeewaiverList}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && feewaiver.length > 0 ? (
                feewaiver.map((row: any, index: number) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.subfeecategory ?? "--"}</TableCell>
                    <TableCell>{row.ed ?? "--"}</TableCell>
                    <TableCell>{row.categoryGender ?? "--"}</TableCell>
                    <TableCell>{row.gender ?? "--"}</TableCell>
                    <TableCell>
                      {row.ed !== "Category"
                        ? row.deductionType === "Amount"
                          ? row.deductionAmount
                          : row.deductionType === "Percentage"
                          ? `${row.deductionAmount} %`
                          : 0
                        : 0}
                    </TableCell>
                    <TableCell align={"center"} width={200}>
                      <Tooltip arrow title="Delete Feewaiver">
                        <Link href={""} onClick={() => deleteFeewaiver(row.id)}>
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
                  handleApi={getFeewaiverList}
                  count={7}
                  status={status}
                  data={feewaiver}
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
          modalTitle={`${modalState?.id ? "Update" : "Create"} Feewaiver`}
          width={"sm"}
          modalBody={
            <FeeWaiverForm
              orgId={orgId}
              feewaiverId={modalState.id}
              handleClose={handleClose}
              handleLoadApi={getFeewaiverList}
              session={session}
            />
          }
        />
      </div>
    </>
  );
}
