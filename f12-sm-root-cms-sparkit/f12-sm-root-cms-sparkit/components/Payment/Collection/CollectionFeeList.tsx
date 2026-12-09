import { Autorenew, Money } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchFeeCollectionList,
} from "@/redux/slice/collection/feeCollectionListSlice";
import { CollectionListProps } from "@/interface/collection/collection";
import RemoteModal from "../../RemoteService/RemoteModal";
import { DeleteModal } from "@/interface/modal";
import RemoteTableInstant from "../../RemoteService/RemoteTableInstant";
import { useRouter } from "next/router";
import CollectionPaymentForm from "./CollectionPaymentForm";
import CollectionFeeListCard from "./CollectionFeeListCard";
import CollectionReport from "./CollectionReport";
import { fetchReport } from "@/redux/slice/collection/feeReportSlice";

export default function CollectionFeeList({
  orgId,
  session,
  academicId,
  classId,
  divisionId,
  studentId,
  studentIds,
  settings,
}: CollectionListProps) {
  const dispatch = useDispatch<any>();
  const rowsPerPage = 20;
  const collection = useSelector(
    (state: any) => state.feeCollectionStoreList.data
  );
  const page = useSelector((state: any) => state.feeCollectionStoreList.page);
  const count = useSelector((state: any) => state.feeCollectionStoreList.count);
  const search = useSelector(
    (state: any) => state.feeCollectionStoreList.search
  );
  const status = useSelector(
    (state: any) => state.feeCollectionStoreList.status
  );
  const [selectedStatement, setSelectedStatement] = useState<any>([]);
  const [isWriteOff, setIsWriteOff] = useState(false);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
  });
  const [modalReportState, setModalReportState] = useState<any>({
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

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const handleReportClose = () => {
    setModalReportState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  const openReport = (selectedPaidIds: string) => {
    const ids = studentId && studentId?.length > 0 ? studentId : studentIds;

    setModalReportState({
      title: "Report",
      isOpen: true,
    });

    dispatch(
      fetchReport({
        session,
        id: selectedPaidIds,
        studentId: ids ?? "",
      })
    );
  };

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getCollectionList = () => {
    dispatch(
      fetchFeeCollectionList({
        session,
        orgId,
        academicId,
        classId,
        divisionId,
        studentId,
        studentIds,
      })
    );
  };

  useEffect(() => {
    getCollectionList();
  }, [search, page]);

  const isCheckedStatement = useCallback(
    () =>
      selectedStatement?.length === collection?.length &&
      selectedStatement?.length > 0,
    [selectedStatement]
  );

  const handleAllStatement = () => {
    if (isCheckedStatement()) {
      setSelectedStatement([]);
    } else {
      setSelectedStatement(collection);
    }
  };

  const handleAll = (data: any) => {
    setSelectedStatement(data);
  };

  const totalAmount =
    selectedStatement &&
    selectedStatement.reduce((total: number, row: any) => {
      const count = row.ft && row.ft.length > 0 ? row.a : 0;
      return total + (count || 0);
    }, 0);

  return (
    <>
      <div className="p-5 pt-8 overflow-hidden">
        <TableContainer>
          <Table aria-label="customized table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell style={{ minWidth: "120px" }}>Category</TableCell>
                <TableCell style={{ minWidth: "180px" }}> Subcat</TableCell>
                <TableCell style={{ minWidth: "180px" }}>Fee Type</TableCell>
                <TableCell style={{ minWidth: "200px" }}>
                  Actual Amt / Due Amt
                </TableCell>
                <TableCell style={{ minWidth: "180px" }}>
                  Amt Due to be Paid
                </TableCell>
                <TableCell>Fine</TableCell>
                <TableCell style={{ minWidth: "130px" }}>Discount</TableCell>
                <TableCell style={{ minWidth: "180px" }}>
                  Previously paid
                </TableCell>
                <TableCell align={"center"}>
                  <Checkbox
                    sx={{
                      color: "#fff",
                      "&.Mui-checked": {
                        color: "#fff",
                      },
                    }}
                    className="common-input relative left-[0px] "
                    checked={isCheckedStatement()}
                    onChange={handleAllStatement}
                    onClick={(e) => e.stopPropagation()}
                  />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {status !== "loading" && collection.length > 0 ? (
                collection.map((row: any, index: number) => (
                  <CollectionFeeListCard
                    key={index}
                    data={row}
                    index={index}
                    selectedStatement={selectedStatement}
                    setSelectedStatement={setSelectedStatement}
                    handleAll={handleAll}
                  />
                ))
              ) : (
                <RemoteTableInstant
                  handleApi={getCollectionList}
                  count={11}
                  status={status}
                  data={collection}
                />
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {totalAmount > 0 && (
          <CollectionPaymentForm
            studentId={
              studentId && studentId?.length > 0 ? studentId : studentIds
            }
            selectedStatement={selectedStatement}
            setSelectedStatement={setSelectedStatement}
            orgId={orgId}
            handleClose={handleClose}
            handleLoadApi={getCollectionList}
            session={session}
            openReport={openReport}
            setIsWriteOff={setIsWriteOff}
            settings={settings}
            totalAmount={Number(totalAmount)}
          />
        )}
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

        {/* <RemoteModal
          open={modalState.isOpen}
          handleClose={handleClose}
          modalTitle={isWriteOff ? `WriteOff Amount` : `Make Payment`}
          width={"sm"}
          modalBody={
            
          }
        /> */}
      </div>

      <RemoteModal
        open={modalReportState.isOpen}
        handleClose={handleReportClose}
        modalTitle={`Fee Report`}
        width={"md"}
        modalBody={<CollectionReport />}
      />
    </>
  );
}
