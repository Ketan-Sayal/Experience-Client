import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type IDate = {
  value: string | null;
};

const initialState: IDate = {
  value: null,
};

export const dateSlice = createSlice({
  name: "date",
  initialState,
  reducers: {
    setDate: (state, action: PayloadAction<Date | string | null>) => {
      if (!action.payload) {
        state.value = null;
      } else if (action.payload instanceof Date) {
        state.value = Number.isNaN(action.payload.getTime())
          ? null
          : action.payload.toISOString();
      } else {
        state.value = action.payload;
      }
    },
  },
});

export const { setDate } = dateSlice.actions;

export default dateSlice.reducer;
