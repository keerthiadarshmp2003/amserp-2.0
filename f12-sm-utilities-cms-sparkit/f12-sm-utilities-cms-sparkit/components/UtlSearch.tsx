import { SearchProps } from "@/interface/utl";
import { SearchOutlined } from "@mui/icons-material";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import React, { useEffect, useRef } from "react";

export default function UtlSearch({
  title,
  functionIn,
  className,
  containerClassName,
}: SearchProps) {
  const [value, setValue] = React.useState("");
  const timeoutIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = () => {
    functionIn(value);
  };

  useEffect(() => {
    timeoutIdRef.current = setTimeout(() => {
      functionIn(value);
    }, 250);
    return () => {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
    };
  }, [value, functionIn]);

  const handleSearchClick = () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }
    runSearch();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearchClick();
    } else if (e.key === "Escape") {
      setValue("");
    }
  };

  return (
    <div className={`${containerClassName ?? ""} tw-search-container`}>
      <TextField
        fullWidth
        className={`${className ?? ""} tw-search`}
        placeholder={`Search ${title ?? ""}`}
        InputProps={{
          disableUnderline: true,
          sx: { fontSize: "default", fontWeight: "bold", color: "#858585" },
          endAdornment: (
            <InputAdornment position={"end"}>
              <IconButton onClick={handleSearchClick}></IconButton>
            </InputAdornment>
          ),
        }}
        variant="standard"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      <SearchOutlined className="!text-[#707070]" color="primary" />
    </div>
  );
}
