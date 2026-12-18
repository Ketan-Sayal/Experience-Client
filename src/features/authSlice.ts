import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface IUser {
  _id: string | null;
  username: string | null;
  email: string | null;
  phone?: string;
  bio?: string;
  savedExperiences?: string[];
  createdAt?: string;
}

interface AuthState {
  value: IUser;
}

const initialState: AuthState = {
  value: {
    _id: null,
    username: null,
    email: null,
    phone: "",
    bio: "",
    savedExperiences: [],
  },
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<IUser>) => {
      state.value = action.payload;
    },
    logout: (state) => {
      state.value = {
        _id: null,
        username: null,
        email: null,
        phone: "",
        bio: "",
        savedExperiences: [],
      };
    },
    setSavedIds: (state, action: PayloadAction<string[]>) => {
      state.value.savedExperiences = action.payload;
    },
  },
});

export const { login, logout, setSavedIds } = authSlice.actions;

export default authSlice.reducer;
