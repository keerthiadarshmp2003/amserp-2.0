import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  change: false,
};

const apiChangeSlice = createSlice({
  name: "apiChangeSlice",
  initialState,
  reducers: {
    handleChange: (state) => {
      state.change = !state.change;
    },
  },
});

export const { handleChange } = apiChangeSlice.actions;
export default apiChangeSlice.reducer;
