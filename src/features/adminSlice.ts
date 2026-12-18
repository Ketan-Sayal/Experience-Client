import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface IAdmin {
  _id: string | null;
  username: string | null;
  email: string | null;
}

interface AdminState {
  value: IAdmin;
}

const initialState: AdminState = {
  value: {
    _id: null,
    username: null,
    email: null,
  },
};

export const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    adminLogin: (state, action: PayloadAction<IAdmin>) => {
      state.value = action.payload;
    },
    adminLogout: (state) => {
      state.value = {
        _id: null,
        username: null,
        email: null,
      };
    },
  },
});

export const { adminLogin, adminLogout } = adminSlice.actions;

export default adminSlice.reducer;
