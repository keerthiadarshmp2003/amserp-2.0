import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  data: [],
};

const onBoardingFileDetails = createSlice({
  name: "onBoardingFileDetails",
  initialState,
  reducers: {
    assignData: (state, action) => {
      state.data = action.payload;
    },
    removeData: (state) => {
      state.data = [];
    },
  },
});

export const { assignData, removeData } = onBoardingFileDetails.actions;
export default onBoardingFileDetails.reducer;
