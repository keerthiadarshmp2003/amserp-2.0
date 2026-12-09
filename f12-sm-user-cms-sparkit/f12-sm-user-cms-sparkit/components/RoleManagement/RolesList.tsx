import {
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
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import {
  Autorenew,
  Delete,
  EditOutlined,
  Visibility,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import RemoteTableInstant from "../RemoteService/RemoteTableInstant";
import {
  changepage,
  fetchRoleList,
} from "@/redux/slice/role-management/roleListSlice";
import { useEffect, useState } from "react";
import RemoteModal from "../RemoteService/RemoteModal";
import RoleForm from "./RoleForm";
import RoleView from "./RoleView";

export default function RolesManagementList({ orgId, session }: any) {
  const dispatch = useDispatch<any>();
  const roleList = useSelector(
    (state: any) => state.roleManagementStoreList.data
  );
  const page = useSelector((state: any) => state.roleManagementStoreList.page);
  const count = useSelector(
    (state: any) => state.roleManagementStoreList.count
  );
  const search = useSelector(
    (state: any) => state.roleManagementStoreList.search
  );
  const status = useSelector(
    (state: any) => state.roleManagementStoreList.status
  );

  const rowsPerPage = 20;

  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  const [viewModalState, setViewModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const getList = () => {
    if (!session?.accessToken) return;
    dispatch(
      fetchRoleList({
        session,
        //  limit: 20,
      })
    );
  };

  const openRoleForm = (id?: string) => {
    setModalState({
      title: "Role",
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

  const openViewModal = (id: string, name: string) => {
    setViewModalState({
      title: name,
      isOpen: true,
      id: id,
    });
  };

  const handleViewClose = () => {
    setViewModalState({
      isOpen: false,
      title: "",
      data: [],
    });
  };

  useEffect(() => {
    if (session?.accessToken) {
      getList();
    }
  }, [search, page, session?.accessToken]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          // dispatch(searchforlist(value));
        }}
        handleButton={() => {
          openRoleForm();
        }}
        isButton={true}
        // handleRefresh={getStaffList}
        title="Role Management"
        buttonTitle="Add"
        searchTitle="Staff"
      />
      <TableContainer>
        <Table aria-label="customized table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Roles</TableCell>
              <TableCell>Reference</TableCell>
              <TableCell align={"center"} style={{ width: "200px" }}>
                Action
                <Autorenew
                  className="ml-1 cursor-pointer !w-[15px] !relative !h-[15px] left-[40%]"
                  onClick={() => {}}
                />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {status !== "loading" && roleList.length > 0 ? (
              roleList.map((row: any, index: number) => (
                <TableRow key={row.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.reference}</TableCell>
                  <TableCell align={"center"}>
                    <Tooltip arrow title={`Edit`}>
                      <EditOutlined
                        className="tw-edit-button"
                        onClick={() => {
                          openRoleForm(row.id);
                        }}
                      />
                    </Tooltip>

                    <Tooltip arrow title={`Edit`}>
                      <Visibility
                        className={`tw-view-button`}
                        color={"action"}
                        onClick={() => openViewModal(row.id, row.name)}
                      />
                    </Tooltip>

                    <Tooltip arrow title={`Delete`}>
                      <Delete
                        className="tw-delete-button"
                        color="action"
                        onClick={() => {}}
                      />
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <RemoteTableInstant
                handleApi={() => {}}
                count={7}
                status={status}
                data={roleList}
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
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={`${modalState.id ? "Update" : "Create"} Role`}
        width={"sm"}
        modalBody={
          <RoleForm
            orgId={orgId}
            roleId={modalState.id}
            handleClose={handleClose}
            handleLoadApi={getList}
            session={session}
          />
        }
      />

      <RemoteModal
        open={viewModalState.isOpen}
        handleClose={handleViewClose}
        modalTitle={`Role Permission`}
        width={"sm"}
        modalBody={
          <RoleView
            roleId={viewModalState.id}
            handleClose={handleViewClose}
            handleLoadApi={getList}
            session={session}
          />
        }
      />
    </>
  );
}
