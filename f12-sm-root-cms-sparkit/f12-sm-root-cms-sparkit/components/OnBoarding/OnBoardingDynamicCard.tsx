import { fetchSocialList } from "@/redux/slice/other/socialListSlice";
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import MiniLoading from "@/public/Icons/minLoading.json";
import Lottie from "@/components/Utilities/LottiePlayer";

export default function OnBoardingDynamicCard({
  session,
  orgId,
  title,
  type,
}: any) {
  const dispatch = useDispatch<any>();
  const status = useSelector((state: any) => state.socialStoreList.status);
  const [data, setData] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await dispatch(
        fetchSocialList({
          session,
          orgId,
          type,
          limit: 0,
        })
      );
      if (!cancelled) {
        setData(result?.payload?.data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="p-7">
      <Card className="border-[1px] border-[#039c7f] w-[200px]">
        <div className="bg-[#039c7f] text-white p-[8px] text-[16px]">
          <p className="text-center">{title}</p>
        </div>
        <div>
          <List className="max-h-[50vh] overflow-y-scroll">
            {status !== "loading" ? (
              data && data.length > 0 ? (
                data.map((item: any, index: number) => (
                  <ListItem key={index}>
                    <ListItemText
                      className="text-[#039c7f] border-b-[2px] pl-4 pb-2"
                      primary={`▪️ ${item.name}`}
                    />
                  </ListItem>
                ))
              ) : (
                <ListItem>
                  <ListItemText
                    className="text-[#039c7f] border-b-[2px] pl-4 pb-2"
                    primary="No Record"
                  />
                </ListItem>
              )
            ) : (
              <Lottie
                animationData={MiniLoading}
                loop={true}
                className="h-[150px]"
              />
            )}
          </List>
        </div>
      </Card>
    </div>
  );
}
