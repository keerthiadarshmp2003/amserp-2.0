import { Checkbox, TableCell, TableRow } from "@mui/material";
import moment from "moment";
import React, { useCallback } from "react";

interface FeeType {
  i: number;
  dd: string;
}

interface CollectionPaidListCardProps {
  data: any;
  index: number;
  selectedPaid: any;
  setSelectedPaid: any;
}

const DivisionReportCard: React.FC<CollectionPaidListCardProps> = ({
  data,
  index,
  selectedPaid,
  setSelectedPaid,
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
      <TableCell>{data.amount ?? "--"}</TableCell>
      <TableCell>
        {moment(data.paidDate).format("DD-MM-YYYY") ?? "--"}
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

export default DivisionReportCard;
