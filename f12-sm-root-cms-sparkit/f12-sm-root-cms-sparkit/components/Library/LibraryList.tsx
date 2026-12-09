import { Autorenew, FileCopy, FindInPage } from "@mui/icons-material";
import { MenuItem, TablePagination, TextField, Tooltip } from "@mui/material";
import React, { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import RemoteMiniHeader from "../RemoteService/RemoteMiniHeader";
import { useDispatch, useSelector } from "react-redux";
import {
  changepage,
  fetchLibraryList,
  searchforlist,
} from "@/redux/slice/library/libraryListSlice";
import { LibraryListProps } from "@/interface/library/library";
import RemoteModal from "../RemoteService/RemoteModal";
import useIsTeacher from "../Utilities/isTeacher";
import Image from "next/image";
import FileView from "../Utilities/FileView";
import moment from "moment";
import RemoteFileShimmer from "../RemoteService/RemoteFileShimmer";

export default function LibraryList({ orgId, session }: LibraryListProps) {
  const dispatch = useDispatch<any>();
  const isTeacher = useIsTeacher();
  const rowsPerPage = 21;
  const [isFilter, setIsFilter] = useState(false);
  const library = useSelector((state: any) => state.libraryStoreList.data);
  const page = useSelector((state: any) => state.libraryStoreList.page);
  const count = useSelector((state: any) => state.libraryStoreList.count);
  const search = useSelector((state: any) => state.libraryStoreList.search);
  const status = useSelector((state: any) => state.libraryStoreList.status);
  const [fileType, setFileType] = useState("");
  const [modalFileViewState, setModalFileViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const handleChangePage = async (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    dispatch(changepage(newPage + 1));
  };

  const openFileView = (url: string, title: string) => {
    setModalFileViewState({
      title: title,
      isOpen: true,
      url: url,
    });
  };

  const handleFileCloseView = () => {
    setModalFileViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const handleFilter = () => {
    setIsFilter(!isFilter);
  };

  const handleApplyFilter = () => {
    setIsFilter(!isFilter);
    getLibraryList();
  };

  const getLibraryList = () => {
    dispatch(fetchLibraryList({ session, orgId, fileType }));
  };

  const extractAfterPrefix = (filePath: string) => {
    const timeTableParts = filePath.split("TIMETABLE_DOC/");
    const homeWorkParts = filePath.split("HOMEWORK_DOC/");
    const classWorkParts = filePath.split("CLASSWORK_DOC/");
    const imageParts = filePath.split("ORGANIZATION_IMAGE/");

    if (homeWorkParts.length > 1) {
      return homeWorkParts[1];
    } else if (classWorkParts.length > 1) {
      return classWorkParts[1];
    } else if (timeTableParts.length > 1) {
      return timeTableParts[1];
    } else if (imageParts.length > 1) {
      return imageParts[1];
    } else {
      return "";
    }
  };

  const limitLetter = (text: string) => {
    return text && text.length > 10 ? `${text.substring(0, 10)}...` : text;
  };

  useEffect(() => {
    getLibraryList();
  }, [search, page]);

  return (
    <>
      <RemoteMiniHeader
        handleSearch={(value: string) => {
          dispatch(searchforlist(value));
        }}
        // handleButton={() => openLibrary("")}
        Icon={FileCopy}
        isButton={!isTeacher}
        // handleRefresh={getLibraryList}
        title="Libraries"
        buttonTitle="Add"
        searchTitle=""
        filter={isFilter}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
        filterChildren={
          <>
            <TextField
              name="type"
              variant="outlined"
              select
              label="Type"
              value={fileType ?? ""}
              onChange={(e: any) => setFileType(e.target.value)}
              fullWidth
              className="common-input tw-filter-input"
              size="small"
            >
              <MenuItem value="">
                <em className="text-gray-400">Select File Type</em>
              </MenuItem>
              <MenuItem value="CLASSWORK_DOC">Class Work</MenuItem>
              <MenuItem value="HOMEWORK_DOC">Home Work</MenuItem>
            </TextField>
          </>
        }
      />
      <div>
        <div className="bg-white min-h-[80vh] p-20 !pt-[40px] relative">
          <div className="!absolute right-[20px] top-2 flex items-center ">
            <div className="mr-5 flex items-center">
              <Tooltip arrow title="File Type">
                <FindInPage className="!w-[15px] !h-[15px]" />
              </Tooltip>
              <p className="ml-1 text-[12px]">
                :{" "}
                {(fileType && fileType)?.length > 0 &&
                fileType === "CLASSWORK_DOC"
                  ? "Class Work"
                  : fileType === "HOMEWORK_DOC"
                  ? "Home Work"
                  : "All"}
              </p>
            </div>
            <Autorenew
              className="ml-1 cursor-pointer !text-[#039d80] !w-[15px]  !h-[15px] "
              onClick={getLibraryList}
            />
          </div>

          {status !== "loading" && library?.length > 0 ? (
            <div className="flex flex-wrap ">
              {library?.map((row: any) => {
                const fileName = extractAfterPrefix(row?.fileName);
                const limitedFileName = limitLetter(fileName);
                const fileExtension = fileName.split(".").pop()?.toLowerCase();
                return (
                  <div
                    key={row?.id}
                    onClick={() => openFileView(row?.fileUrl, fileName ?? "--")}
                    className="flex cursor-pointer flex-col justify-start items-center w-[135px] h-[130px]"
                  >
                    <Image
                      src={
                        fileExtension === "pdf"
                          ? "/images/pdf.png"
                          : "/images/image.png"
                      }
                      width={100}
                      height={100}
                      alt="Attachment"
                    />
                    <p className="tw-view-text text-center w-[100px] !text-[12px]">
                      {limitedFileName ?? <p>--</p>}
                    </p>
                    <p className="text-[8px] -mt-2 text-gray-400  text-center w-[100px]">
                      {moment(row?.createdDate).format("DD-MM-YYYY") ?? (
                        <p>--</p>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <RemoteFileShimmer
              handleApi={getLibraryList}
              data={library ? library?.length : 0}
              status={status}
            />
          )}
        </div>
        <TablePagination component="div"
          className={"tw-pagination"}
          count={count ?? 0}
          page={page ? page - 1 : 0}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[]}
        />

        <RemoteModal
          open={modalFileViewState.isOpen}
          handleClose={handleFileCloseView}
          modalTitle={modalFileViewState.title}
          width={"md"}
          modalBody={<FileView link={modalFileViewState.url} />}
        />
      </div>
    </>
  );
}
