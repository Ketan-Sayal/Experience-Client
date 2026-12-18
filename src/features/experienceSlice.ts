import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface IBookingSlot {
  _id?: string;
  date: string | Date;
  timings: string[];
}

export interface IBookedSlot {
  _id?: string;
  date: string;
  timings: string;
  user: string;
  quantity?: number;
  bookingRef?: string;
}

export interface IOfferCode {
  _id?: string;
  code: string;
  offerPercent: number;
}

export interface IExperience {
  _id: string;
  adminId: string;
  title: string;
  description: string;
  place: string;
  price: number;
  category?: string;
  duration?: string;
  maxGuests?: number;
  bookingsData: IBookingSlot[];
  offerCodesData: IOfferCode[];
  alreadyBooked: IBookedSlot[];
  pic: string;
  gallery?: string[];
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

interface IInitialState {
  value: IExperience | null;
}

const initialState: IInitialState = {
  value: null,
};

export const experienceSlice = createSlice({
  name: "experience",
  initialState,
  reducers: {
    setExperience: (state, action: PayloadAction<IExperience | null>) => {
      state.value = action.payload;
    },
  },
});

export const { setExperience } = experienceSlice.actions;

export default experienceSlice.reducer;
