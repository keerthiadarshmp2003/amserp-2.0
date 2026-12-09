import { Checkbox, TableCell, TableRow } from "@mui/material";
import moment from "moment";
import React, { useCallback } from "react";

interface CollectionPaidListCardProps {
  data: any;
  index: number;
  selectedPayment: any;
  setSelectedPayment: any;
}

const QuickPatmentListCard: React.FC<CollectionPaidListCardProps> = ({
  data,
  index,
  selectedPayment,
  setSelectedPayment,
}) => {
  const handleStatement = useCallback((row: any) => {
    setSelectedPayment((prevState: any) => {
      return prevState.some((item: any) => item.id === row.id)
        ? prevState.filter((item: any) => item.id !== row.id)
        : [...prevState, row];
    });
  }, []);

  const isCheckedStatement = useCallback(
    (id: number) => selectedPayment.some((item: any) => item.id === id),
    [selectedPayment]
  );

  return (
    <TableRow key={data.id}>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{data.admissionNo ?? "--"}</TableCell>
      <TableCell>{data.studentName ?? "--"}</TableCell>
      <TableCell>{data.amount ?? 0}</TableCell>
      <TableCell>{data.totalAmount ?? 0}</TableCell>
      <TableCell>{data.fine ?? 0}</TableCell>
      <TableCell>
        {moment(data.createDate).format("DD-MM-YYYY") ?? "--"}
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

export default QuickPatmentListCard;
