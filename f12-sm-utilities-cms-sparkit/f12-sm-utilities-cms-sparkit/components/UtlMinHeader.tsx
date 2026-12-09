import React from "react";
import UtlSearch from "./UtlSearch";
import AddIcon from "@mui/icons-material/Add";
import "tailwindcss/tailwind.css";
import { MinHeaderProps } from "@/interface/utl";
import { Tooltip } from "@mui/material";
import { FilterAlt, Refresh } from "@mui/icons-material";
import UtlFilter from "./UtlFilter";

export default function UtlMinHeader({
  title,
  Icon,
  searchTitle,
  isButton,
  handleSearch,
  handleButton,
  handleRefresh,
  handleFilter,
  handleApplyFilter,
  filterChildren,
  filterClassName,
  filter,
  FilterIcon,
}: MinHeaderProps) {
  return (
    <header className={`tw-mini-header `}>
      <div className={` tw-sub-header-container  `}>
        {Icon && <Icon className={`tw-header-icon`} />}
        <p className={`tw-icon-title `}>{title}</p>
      </div>
      <div
        className={`flex items-center w-full sm:!w-auto justify-center sm:justify-normal `}
      >
        {handleSearch && (
          <UtlSearch functionIn={handleSearch} title={searchTitle} />
        )}
        {handleFilter && (
          <Tooltip title="Filter" arrow>
            {FilterIcon ? (
              <FilterIcon
                className="tw-mini-header-button"
                onClick={handleFilter}
              />
            ) : (
              <FilterAlt
                className="tw-mini-header-button"
                onClick={handleFilter}
              />
            )}
          </Tooltip>
        )}
        {handleRefresh && (
          <Tooltip title="Refresh" arrow>
            <Refresh
              className="tw-mini-header-button"
              onClick={handleRefresh}
            />
          </Tooltip>
        )}
        {isButton && (
          <Tooltip title="Add" arrow>
            <AddIcon className="tw-mini-header-button" onClick={handleButton} />
          </Tooltip>
        )}
      </div>
      <UtlFilter
        filter={filter}
        className={filterClassName}
        handleFilter={handleFilter}
        handleApplyFilter={handleApplyFilter}
      >
        {filterChildren}
      </UtlFilter>
    </header>
  );
}
