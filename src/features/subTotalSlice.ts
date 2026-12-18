import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type SubTotal = {
  value: number;
};

const initialState: SubTotal = {
  value: 0,
};

export const subTotalSlice = createSlice({
  name: "subTotal",
  initialState,
  reducers: {
    setSubTotal: (state, action: PayloadAction<number>) => {
      state.value = action.payload;
    },
  },
});

export const { setSubTotal } = subTotalSlice.actions;

export default subTotalSlice.reducer;
