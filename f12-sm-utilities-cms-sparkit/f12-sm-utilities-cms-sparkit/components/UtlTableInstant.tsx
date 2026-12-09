import { TableCell, TableRow } from "@mui/material";
import UtlTableShimmer from "./UtlTableShimmer";
import UtlNoData from "./UtlNoData";

const UtlTableInstant = ({
  status,
  data,
  count,
  handleApi,
}: {
  status: string;
  data: any;
  count: number;
  handleApi: () => void;
}) => {
  const rows = [];
  if (status === "loading") {
    for (let index = 0; index < 8; index++) {
      rows.push(
        <TableRow key={index}>
          <UtlTableShimmer
            shimmer={{ className: "tw-table-shimmer", line: 1 }}
            count={count}
          />
        </TableRow>
      );
    }
  } else {
    rows.push(
      <TableRow key="no-data">
        <TableCell className="!p-0" colSpan={count}>
          <UtlNoData handleApi={handleApi} />
        </TableCell>
      </TableRow>
    );
  }

  return <>{rows}</>;
};

export default UtlTableInstant;
