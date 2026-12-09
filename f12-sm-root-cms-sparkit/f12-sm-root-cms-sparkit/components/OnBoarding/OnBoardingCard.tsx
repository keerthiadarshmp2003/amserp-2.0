import { fetchSocialList } from "@/redux/slice/other/socialListSlice";
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import React, { useEffect } from "react";

export default function OnBoardingCard({ data, title }: any) {
  return (
    <div className="p-7">
      <Card className="border-[1px] border-[#039c7f] w-[200px]">
        <div className="bg-[#039c7f] text-white p-[8px] text-[16px]">
          <p className="text-center">{title}</p>
        </div>
        <div>
          <List className="max-h-[50vh] overflow-y-scroll">
            {data.map((item: any, index: number) => (
              <ListItem key={index}>
                <ListItemText
                  className="text-[#039c7f] border-b-[2px] pl-4 pb-2"
                  primary={`▪️ ${item}`}
                />
              </ListItem>
            ))}
          </List>
        </div>
      </Card>
    </div>
  );
}
