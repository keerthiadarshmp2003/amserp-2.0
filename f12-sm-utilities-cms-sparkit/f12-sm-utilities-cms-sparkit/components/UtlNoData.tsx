import { Folder, Refresh } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import React from "react";

export default function UtlNoData({ handleApi }: { handleApi: () => void }) {
  return (
    <div className="overflow-hidden flex flex-col items-center justify-center h-[70vh] bg-gray-100 text-center p-4 sm:p-6 sm: lg:p-8">
      <img
        src={`${process.env.BASE_URL}/images/no-data.png`}
        alt="No data"
        className="w-2/3 sm:w-1/4 -mt-[20px] mb-6"
      />
      <p className="text-2xl sm:text-3xl font-bold text-[#03a083] flex items-center mb-2">
        <span>There is No Data</span>
        <Folder className="inline-block ml-2" />
      </p>
      <p className="text-sm sm:text-base text-gray-700 mb-4">
        This page currently contains no data. Please check back later for
        updates or refresh the page.
      </p>
      <IconButton
        onClick={handleApi}
        color="primary"
        className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] text-white p-3 rounded-full shadow-sm transform transition-transform duration-500 ease-in-out hover:rotate-180"
      >
        <Refresh className="text-white transition-all duration-300 ease-in-out transform hover:scale-110" />
      </IconButton>
    </div>
  );
}
