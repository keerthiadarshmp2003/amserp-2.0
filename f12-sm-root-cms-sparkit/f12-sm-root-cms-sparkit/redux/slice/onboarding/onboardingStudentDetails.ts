import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  data: [],
};

const onboardingStudentDetails = createSlice({
  name: "onboardingStudentDetails",
  initialState,
  reducers: {
    assignStudentData: (state, action) => {
      state.data = action.payload;
    },
    removeStudentData: (state) => {
      state.data = [];
    },
  },
});

export const { assignStudentData, removeStudentData } =
  onboardingStudentDetails.actions;
export default onboardingStudentDetails.reducer;
