import { FeedTwoTone } from "@mui/icons-material";
import {
  Checkbox,
  MenuItem,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import React, { useState, useCallback, useEffect } from "react";

interface FeeType {
  i: number;
  ti: string;
  dd: string;
  f: number;
  fa: number;
  ua: any;
}

interface CollectionFeeListCardProps {
  data: {
    id: number;
    feeCategory: string;
    subFeeCategory: string;
    feeTypes: FeeType[];
    feeTypeCount: number;
    dueAmount: number;
    amount: number;
    amountToBePaid: number;
    isCompleted: boolean;
    fineAmount: string;
    actualAmount: string;
    subFeeCategoryId: string;
  };
  index: number;
  selectedStatement: any;
  setSelectedStatement: any;
  handleAll: any;
}

const regex = /^\d*\.?\d*$/;

const FeeTypeCard = ({
  row,
  handleType,
  isChecked,
  setFeeType,
  setSelectedStatement,
  data,
  dueAmount,
  discountAmount,
  count,
  selectedStatement,
  onFineAmountChange,
  fineAmounts,
  icount,
  setDueAmount,
}: any) => {
  const [fine, setFine] = useState<string>(
    fineAmounts[icount] || (row?.ifp ? row?.fa : row?.f) || "0"
  );
  const handleFine = useCallback(() => {
    setFeeType((prevState: FeeType[]) => {
      const updatedFeeType = prevState.map((item: FeeType) => {
        if (item.i === row.i) {
          return { ...item, f: Number(fine) };
        }
        return item;
      });

      const ft = updatedFeeType.map((item) => ({
        i: item.i,
        dd: item.dd,
        f: item.f ?? 0,
        ti: item.ti,
      }));

      const updatedRow = {
        id: data.id,
        ft,
        a: dueAmount === data?.dueAmount ? undefined : dueAmount,
        d: discountAmount,
        sfc: data?.subFeeCategoryId,
      };

      setSelectedStatement((prevStatements: any[]) => {
        const itemExists = prevStatements.some((item) => item.id === data.id);

        if (itemExists) {
          return prevStatements.map((item) =>
            item.id === data.id ? updatedRow : item
          );
        } else {
          return [...prevStatements, updatedRow];
        }
      });

      return updatedFeeType;
    });
  }, [
    fine,
    row.i,
    setFeeType,
    setSelectedStatement,
    row,
    data,
    dueAmount,
    discountAmount,
  ]);

  useEffect(() => {
    handleFine();
  }, [fine, handleFine]);

  const handleCheckboxChange = () => {
    const updatedRow = { ...row, f: Number(fine) };
    handleType(updatedRow);
  };

  return (
    <MenuItem
      key={row.i}
      className="!flex !items-center !p-4  bg-white rounded-md shadow hover:bg-gray-100 transition duration-200"
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      disabled={row?.ip}
    >
      <Checkbox
        className="custom-checkbox common-input"
        checked={!row?.ip && isChecked(row.i)}
        onChange={handleCheckboxChange}
      />

      <div className="flex flex-col flex-grow ml-3">
        <p className="text-sm font-medium text-gray-800 underline">{row.dd}</p>
        <div className=" items-center mt-2">
          <div className="flex items-center">
            <span className="text-sm text-gray-600 mr-2">Fine : {""}</span>
            <TextField
              name="fineAmount"
              variant="outlined"
              value={fine}
              size="small"
              className="common-input w-24"
              disabled={!isChecked(row.i)}
              onChange={(e: any) => {
                const newAmount = e.target.value;
                if (newAmount === "" || regex.test(newAmount)) {
                  onFineAmountChange(e.target.value, icount);
                  setFine(e.target.value);
                }
              }}
            />
          </div>

          {isChecked(row.i) && (
            <span className="text-sm text-gray-600">
              Discount: {(discountAmount / count).toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </MenuItem>
  );
};

const CollectionFeeListCard: React.FC<CollectionFeeListCardProps> = ({
  data,
  index,
  selectedStatement,
  setSelectedStatement,
}) => {
  const [feeType, setFeeType] = useState<FeeType[]>([]);
  const [dueAmount, setDueAmount] = useState(0);
  const filteredUnpaidFeeTypes =
    data?.feeTypes?.filter((item: any) => !item.ip) || [];
  const totalAmount =
    feeType?.length > 0 && filteredUnpaidFeeTypes.length > 0
      ? (
          ((Number(data?.amount) || 0) / filteredUnpaidFeeTypes.length) *
          feeType.length
        ).toFixed(2)
      : "0.00";
  const [discountAmount, setDiscountAmount] = useState("0");
  const [fineAmounts, setFineAmounts] = useState<any>([]);
  const feeTypeValidation = feeType.length === 0;

  const handleFineAmountChange = (amount: string, index: number) => {
    setFineAmounts((prev: any) => {
      const updatedFineAmounts = [...prev];
      updatedFineAmounts[index] = amount;
      return updatedFineAmounts;
    });
  };

  const handleType = useCallback(
    (row: FeeType) => {
      const clickedIndex = data?.feeTypes.findIndex((item) => item.i === row.i);

      setFeeType((prevFeeTypes) => {
        const isAlreadySelected = prevFeeTypes.some(
          (item) => item.i === data.feeTypes[clickedIndex].i
        );

        let updatedFeeTypes = [...prevFeeTypes];

        if (!isAlreadySelected) {
          const selectedItems = data?.feeTypes.filter(
            (item: any, index) => index <= clickedIndex && !item.ip
          );

          const uniqueItemsSet = new Set(updatedFeeTypes.map((item) => item.i));

          selectedItems.forEach((item) => {
            if (!uniqueItemsSet.has(item.i)) {
              updatedFeeTypes.push(item);
            }
          });
        } else {
          updatedFeeTypes = updatedFeeTypes.filter(
            (item, index) => index < clickedIndex
          );
        }

        const ft = updatedFeeTypes.map((item) => ({
          i: item.i,
          dd: item.dd,
          f: item.f,
          ti: item.ti,
        }));

        const totalDueAmount = updatedFeeTypes.reduce((sum, item) => {
          return sum + (item.ua ? parseFloat(item.ua) : 0);
        }, 0);

        setDueAmount(totalDueAmount);

        const updatedRow = {
          id: data.id,
          ft,
          a: Number(dueAmount) === data?.dueAmount ? undefined : dueAmount,
          d: discountAmount,
          sfc: data.subFeeCategoryId,
        };

        setSelectedStatement((prevStatements: any[]) => {
          const itemExists = prevStatements.some((item) => item.id === data.id);
          if (clickedIndex === 0) {
            return [];
          } else {
            if (itemExists) {
              return prevStatements.map((item) =>
                item.id === data.id ? updatedRow : item
              );
            } else {
              return [...prevStatements, updatedRow];
            }
          }
        });

        return updatedFeeTypes;
      });
    },
    [data, setSelectedStatement, dueAmount, discountAmount]
  );

  const handleStatement = useCallback(
    (row: any) => {
      const fdi = feeType.map((item: any) => item.i).join(",");

      setSelectedStatement((prevState: any) => {
        const updatedRow = { ...row, fdi };
        return prevState.some((item: any) => item.id === row.id)
          ? prevState.filter((item: any) => item.id !== row.id)
          : [...prevState, updatedRow];
      });
    },
    [feeType, totalAmount, data, setSelectedStatement]
  );

  const isChecked = useCallback(
    (i: number) => feeType.some((item) => item.i === i),
    [feeType]
  );

  const isCheckedStatement = useCallback(
    (id: number) => selectedStatement.some((item: any) => item.id === id),
    [selectedStatement]
  );

  const handleDueAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAmount = e.target.value;
    if (newAmount === "" || regex.test(newAmount)) {
      setDueAmount(Number(newAmount));
      setSelectedStatement((prevStatements: any[]) => {
        const updatedStatements = prevStatements.map((item) => {
          if (item.id === data.id) {
            return {
              ...item,
              a: newAmount,
            };
          }
          return item;
        });

        const itemExists = prevStatements.some((item) => item.id === data.id);
        if (!itemExists) {
          return [...prevStatements, { ...data, a: newAmount }];
        }

        return updatedStatements;
      });
    }
  };

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAmount = e.target.value;
    if (newAmount === "" || regex.test(newAmount)) {
      setDiscountAmount(newAmount);

      setSelectedStatement((prevStatements: any[]) => {
        const updatedStatements = prevStatements.map((item) => {
          if (item.id === data.id) {
            return {
              ...item,
              d: newAmount,
            };
          }
          return item;
        });

        const itemExists = prevStatements.some((item) => item.id === data.id);
        if (!itemExists) {
          return [...prevStatements, { ...data, d: newAmount }];
        }

        return updatedStatements;
      });
    }
  };

  useEffect(() => {
    const amount = Number(data?.amount) || 0;

    if (feeType?.length > 0) {
      const filteredFeeTypes =
        data?.feeTypes.filter((item: any) => !item.ip) || [];
      const totalAmount = amount / filteredFeeTypes.length;
      const actualAmount = (totalAmount * feeType?.length).toFixed(2);
      setSelectedStatement((prevStatements: any[]) => {
        const updatedStatements = prevStatements.map((item) => {
          if (item.id === data.id) {
            return {
              ...item,
              a: Number(actualAmount),
            };
          }
          return item;
        });

        const itemExists = prevStatements.some((item) => item.id === data.id);
        if (!itemExists) {
          return [...prevStatements, { ...data, a: Number(actualAmount) }];
        }

        return updatedStatements;
      });
    }
  }, [feeType, data?.amount, data?.feeTypes.length]);

  return (
    <TableRow key={data.id}>
      <TableCell>{index + 1}</TableCell>
      <TableCell style={{ minWidth: "120px" }}>
        {data.feeCategory || "--"}
      </TableCell>
      <TableCell style={{ minWidth: "180px" }}>
        {data.subFeeCategory || "--"}
      </TableCell>
      <TableCell style={{ minWidth: "200px" }}>
        <TextField
          name="feeType"
          variant="outlined"
          select
          fullWidth
          value={`${feeTypeValidation ? `All` : feeType?.length}`}
          className="common-input"
          size="small"
          disabled={false}
        >
          {feeType && feeType?.length > 0 && (
            <MenuItem value={feeType?.length}>
              {feeType?.length} Selected
            </MenuItem>
          )}
          {feeType && feeType?.length === 0 && (
            <MenuItem value={"All"}>Select</MenuItem>
          )}
          {data.feeTypes.map((row, index) => (
            <FeeTypeCard
              key={row.i}
              row={row}
              handleType={handleType}
              isChecked={isChecked}
              setFeeType={setFeeType}
              setSelectedStatement={setSelectedStatement}
              data={data}
              dueAmount={dueAmount}
              setDueAmount={setDueAmount}
              discountAmount={discountAmount}
              count={feeType?.length ?? 1}
              selectedStatement={selectedStatement}
              onFineAmountChange={handleFineAmountChange}
              icount={index}
              fineAmounts={fineAmounts}
            />
          ))}
        </TextField>
      </TableCell>
      <TableCell>
        {" "}
        {false ? (
          <p className="text-green-600">Paid</p>
        ) : (
          <p>
            {data?.actualAmount} / {data?.dueAmount}
          </p>
        )}
      </TableCell>
      <TableCell style={{ width: "150px" }}>
        {" "}
        <TextField
          name="dueAmount"
          variant="outlined"
          value={dueAmount ?? 0}
          onChange={handleDueAmountChange}
          size="small"
          className="common-input"
          disabled={false}
        />
      </TableCell>
      <TableCell>
        {feeType?.reduce((total, row) => total + (row.f || 0), 0) ?? 0}
      </TableCell>
      <TableCell style={{ width: "150px" }}>
        {" "}
        <TextField
          name="discountAmount"
          variant="outlined"
          value={discountAmount ?? 0}
          onChange={handleDiscountChange}
          size="small"
          className="common-input"
          disabled={false}
        />
      </TableCell>
      <TableCell>{data.amountToBePaid || 0}</TableCell>
      <TableCell align="center">
        {" "}
        {!false ? (
          <Tooltip
            arrow
            title={feeTypeValidation ? "Select atleast one fee type" : ""}
          >
            <Checkbox
              className={` common-input  ${
                feeTypeValidation ? "custom-non-checkbox" : "custom-checkbox"
              } `}
              // disabled={false || feeTypeValidation}
              checked={feeTypeValidation ? false : isCheckedStatement(data.id)}
              onChange={() => !feeTypeValidation && handleStatement(data)}
              onClick={(e) => e.stopPropagation()}
            />
          </Tooltip>
        ) : (
          <Checkbox
            className={`  common-input `}
            disabled={false}
            checked={false}
          />
        )}
      </TableCell>
    </TableRow>
  );
};

export default CollectionFeeListCard;
