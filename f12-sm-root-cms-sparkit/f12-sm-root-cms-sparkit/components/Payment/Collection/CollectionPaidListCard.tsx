import LimitLetter from "@/components/Utilities/LimitLetter";
import { Delete, FeedTwoTone } from "@mui/icons-material";
import {
  Checkbox,
  ListItemText,
  MenuItem,
  TableCell,
  TableRow,
  TextField,
} from "@mui/material";
import moment from "moment";
import React, { useState, useCallback, useEffect } from "react";

interface FeeType {
  i: number;
  dd: string;
}

interface CollectionPaidListCardProps {
  data: any;
  index: number;
  selectedPaid: any;
  setSelectedPaid: any;
  handleDelete: () => void;
}

const CollectionPaidListCard: React.FC<CollectionPaidListCardProps> = ({
  data,
  index,
  selectedPaid,
  setSelectedPaid,
  handleDelete,
}) => {
  const handleStatement = useCallback((row: any) => {
    setSelectedPaid((prevState: any) => {
      return prevState.some((item: any) => item.id === row.id)
        ? prevState.filter((item: any) => item.id !== row.id)
        : [...prevState, row];
    });
  }, []);

  const isCheckedStatement = useCallback(
    (id: number) => selectedPaid.some((item: any) => item.id === id),
    [selectedPaid]
  );

  return (
    <TableRow key={data.id}>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{data.type ?? "--"}</TableCell>
      <TableCell>
        <div className="">
          <p>{data.subFeeCategory ?? "--"}</p>
          <p className="text-[10px]">{`[${data.feeType ?? "--"}]`}</p>
        </div>
      </TableCell>
      <TableCell>
        {data
          ? Number(data.amount) + (Number(data.fine) - Number(data.discount))
          : 0}
      </TableCell>
      <TableCell>
        {moment(data.paidDate).format("DD-MM-YYYY") ?? "--"}
      </TableCell>
      {/* <TableCell>{data.fine ?? "--"}</TableCell>
      <TableCell>{data.discount ?? "--"}</TableCell> */}
      <TableCell>{data.paymentMethod ?? "--"}</TableCell>
      {/* <TableCell>{data.cheque ?? "--"}</TableCell> */}
      <TableCell>{LimitLetter(data.remark, 10) ?? "--"}</TableCell>
      <TableCell align={"center"}>
        <Delete
          className={"tw-delete-button"}
          onClick={handleDelete}
          color={"secondary"}
        />
      </TableCell>
      <TableCell align={"center"}>
        <Checkbox
          className="common-input custom-checkbox"
          checked={isCheckedStatement(data.id)}
          onChange={() => handleStatement(data)}
          onClick={(e) => e.stopPropagation()}
        />
      </TableCell>
    </TableRow>
  );
};

export default CollectionPaidListCard;
