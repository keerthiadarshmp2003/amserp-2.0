import { fetchBatchList } from "@/redux/slice/batch/batchListSlice";
import { fetchClassList } from "@/redux/slice/class/classListSlice";
import { ExpandMore } from "@mui/icons-material";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import Lottie from "@/components/Utilities/LottiePlayer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import MiniLoading from "@/public/Icons/minLoading.json";

export default function OnBoardingClassCard({ orgId, session }: any) {
  const dispatch = useDispatch<any>();
  const classes = useSelector(
    (state: any) => state.classStoreList.dataWithoutacademicId
  );
  const division = useSelector((state: any) => state.batchStoreList.data);
  const classStatus = useSelector((state: any) => state.classStoreList.status);
  const divisionStatus = useSelector(
    (state: any) => state.batchStoreList.status
  );
  const [expanded, setExpanded] = useState<string>("");
  const [selecteClassId, setSelectedClassId] = useState("");

  const handleChange = (panel: string) => {
    if (expanded === panel) {
      setExpanded("");
    } else {
      setExpanded(panel);
    }
  };

  const getClassList = () => {
    dispatch(
      fetchClassList({
        session,
        orgId,
        academicId: session?.academicId,
        isWithout: true,
      })
    );
  };

  const getBatchList = () => {
    dispatch(
      fetchBatchList({
        session,
        orgId,
        classId: selecteClassId,
        isMain: false,
        isNewClass: false,
      })
    );
  };

  const handleClassId = (id: string) => {
    setSelectedClassId(id);
  };

  useEffect(() => {
    getClassList();
  }, []);

  useEffect(() => {
    if (selecteClassId) {
      getBatchList();
    }
  }, [selecteClassId]);

  return (
    <div className="p-7">
      <Card className="border-[1px] border-[#039c7f] w-[200px]">
        <div className="bg-[#039c7f] text-white p-[8px] text-[16px]">
          <p className="text-center">{"Class & Division"}</p>
        </div>
        <CardContent>
          <List className="max-h-[50vh] overflow-y-scroll">
            {classStatus !== "loading" ? (
              classes &&
              classes?.length > 0 &&
              classes.map((item: any, index: number) => (
                <Accordion
                  className="!shadow-none "
                  key={index}
                  expanded={expanded === item.id}
                  onChange={() => {
                    handleChange(item.id);
                    handleClassId(item.id);
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMore />}
                    aria-controls="panel1bh-content"
                    id="panel1bh-header"
                  >
                    <ListItemText
                      className="text-[#039c7f]"
                      primary={`▪️ ${item.className}`}
                    />
                  </AccordionSummary>
                  <AccordionDetails className="!bg-gray-200">
                    {divisionStatus !== "loading" ? (
                      division && division?.length > 0 ? (
                        division?.map((row: any, index: number) => (
                          <p key={index} className="text-[14px]">
                            ▪️ {row.name}
                          </p>
                        ))
                      ) : (
                        <p>No Division</p>
                      )
                    ) : (
                      <Lottie
                        animationData={MiniLoading}
                        loop={true}
                        className="h-[150px]"
                      />
                    )}
                  </AccordionDetails>
                </Accordion>
              ))
            ) : (
              <Lottie
                animationData={MiniLoading}
                loop={true}
                className="h-[260px]"
              />
            )}
          </List>
        </CardContent>
      </Card>
    </div>
  );
}
