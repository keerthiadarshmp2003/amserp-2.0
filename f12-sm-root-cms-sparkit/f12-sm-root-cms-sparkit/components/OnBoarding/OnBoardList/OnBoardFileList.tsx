import {
  changepage,
  fetchOnBoardingList,
} from "@/redux/slice/onboarding/onboardingListSlice";
import { Grid, TablePagination } from "@mui/material";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import LimitLetter from "../../Utilities/LimitLetter";
import RemoteFileShimmer from "../../RemoteService/RemoteFileShimmer";
import { useRouter } from "next/router";
import { OnBoardingList } from "@/interface/onboarding/onboarding";
import { assignData } from "@/redux/slice/onboarding/onboardingFileDetails";
import { fetchOnboardingView } from "@/redux/slice/onboarding/onboardingViewSlice";

export default function OnBoardFileList({
  session,
  orgId,
}: {
  session: any;
  orgId: string;
}) {
  const rowsPerPage = 20;
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const files = useSelector((state: any) => state.onBoardingStoreList.data);
  const page = useSelector((state: any) => state.onBoardingStoreList.page);
  const count = useSelector((state: any) => state.onBoardingStoreList.count);
  const status = useSelector((state: any) => state.onBoardingStoreList.status);
  const [modalState, setModalState] = useState<any>({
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

  const getOnBoardingList = () => {
    dispatch(fetchOnBoardingList({ session, orgId }));
  };

  const handleFilePath = (data: any) => {
    dispatch(assignData(data));
    router.push(`/onboarding/${data?.id}`);
  };

  const getOnboardingDetails = (id: string) => {
    dispatch(fetchOnboardingView({ session, id }));
  };

  useEffect(() => {
    getOnBoardingList();
  }, [page]);

  return (
    <div className=" min-h-[75vh] p-5  overflow-scroll">
      {status !== "loading" && files?.length > 0 ? (
        <Grid xs={12} sm={12} md={12} item className="tw-grid">
          <div className="flex flex-wrap ">
            {files?.map((row: any) => (
              <div
                key={row?.id}
                onClick={() => {
                  handleFilePath(row);
                  getOnboardingDetails(row?.id);
                }}
                className="flex cursor-pointer flex-col justify-start items-center w-[150px] h-[150px]"
              >
                <Image
                  src={"/images/excel.png"}
                  width={100}
                  height={100}
                  alt="Lesson plan"
                />
                <p className="tw-view-text text-center w-[100px] !text-[12px] ml-[15px]">
                  {row?.title && row?.title?.length > 0 ? (
                    LimitLetter(row?.title, 15)
                  ) : (
                    <p>--</p>
                  )}
                </p>
              </div>
            ))}
          </div>
        </Grid>
      ) : (
        <RemoteFileShimmer
          handleApi={getOnBoardingList}
          data={files ? files?.length : 0}
          status={status}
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
    </div>
  );
}
