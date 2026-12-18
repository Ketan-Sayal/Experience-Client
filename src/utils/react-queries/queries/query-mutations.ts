import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addOrUpdateReview,
  adminSignin,
  cancelUserBooking,
  changeUserPassword,
  createBooking,
  createExperience,
  deleteExperience,
  getAdminBookings,
  getAdminStats,
  getAdminUsers,
  getAllExperiences,
  getBookingDetails,
  getExperienceAvailability,
  getExperienceById,
  getExperienceReviews,
  getExperiences,
  getPersonalizedRecommendations,
  getRelatedExperiences,
  getSavedExperiences,
  getSearchData,
  getUserDashboard,
  getUserDataByToken,
  getUserNotifications,
  getUserPurchases,
  markAllNotificationsRead,
  markNotificationRead,
  recordRecentlyViewed,
  rescheduleUserBooking,
  signin,
  signup,
  toggleSavedExperience,
  updateAdminBookingStatus,
  updateExperience,
  updateUserProfile,
  validatePromo,
} from ".";
import { KEYS } from "./queryKeys";
import type { IUser } from "../../../features/authSlice";
import {
  fetchExperienceEnrichment,
  fetchVerifiedMapListings,
} from "../../../services/placeMediaService";

export const SignupMutation = () => {
  return useMutation({
    mutationFn: (data: { username: string; email: string; password: string }) => signup(data),
  });
};

export const SigninMutation = () => {
  return useMutation({
    mutationFn: (data: { email: string; password: string }) => signin(data),
  });
};

export const AdminSigninMutation = () => {
  return useMutation({
    mutationFn: (data: { email: string; password: string }) => adminSignin(data),
  });
};

export const UpdateProfileMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string; username?: string; phone?: string; bio?: string }) =>
      updateUserProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_BY_TOKEN] });
    },
  });
};

export const ChangePasswordMutation = () => {
  return useMutation({
    mutationFn: (data: { token: string; currentPassword: string; newPassword: string }) =>
      changeUserPassword(data),
  });
};

export const BookExperenceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      experienceId: string;
      date: Date | string;
      timings: string;
      token: string;
      amount: number;
      user: IUser;
      quantity: number;
      offerCode?: string;
      guestName?: string;
      guestEmail?: string;
      guestPhone?: string;
    }) => createBooking(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_PURCHASES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_NOTIFICATIONS] });
      queryClient.invalidateQueries({
        queryKey: [KEYS.GET_EXPERIENCE_BY_ID, variables.experienceId],
      });
      queryClient.invalidateQueries({
        queryKey: [KEYS.GET_EXPERIENCE_AVAILABILITY, variables.experienceId],
      });
    },
  });
};

export const CancelBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string; bookingId: string; reason?: string }) =>
      cancelUserBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_PURCHASES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_DASHBOARD] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_NOTIFICATIONS] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT] });
    },
  });
};

export const RescheduleBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string; bookingId: string; date: string; timings: string }) =>
      rescheduleUserBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_PURCHASES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_DASHBOARD] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_NOTIFICATIONS] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCE_AVAILABILITY] });
    },
  });
};

export const ToggleSavedMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string; experienceId: string }) =>
      toggleSavedExperience(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_DASHBOARD] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_SAVED_EXPERIENCES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_BY_TOKEN] });
    },
  });
};

export const RecordViewMutation = () => {
  return useMutation({
    mutationFn: (data: { token: string; experienceId: string }) =>
      recordRecentlyViewed(data),
  });
};

export const AddReviewMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      token: string;
      experienceId: string;
      rating: number;
      comment: string;
    }) => addOrUpdateReview(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [KEYS.GET_EXPERIENCE_REVIEWS, variables.experienceId],
      });
      queryClient.invalidateQueries({
        queryKey: [KEYS.GET_EXPERIENCE_BY_ID, variables.experienceId],
      });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT] });
    },
  });
};

export const MarkNotificationReadMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string; id: string }) => markNotificationRead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_NOTIFICATIONS] });
    },
  });
};

export const MarkAllNotificationsReadMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { token: string }) => markAllNotificationsRead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_USER_NOTIFICATIONS] });
    },
  });
};

export const ValidatePromoMutation = () => {
  return useMutation({
    mutationFn: (data: { token: string; offerCode: string; experienceId: string }) =>
      validatePromo(data),
  });
};

export const CreateExperience = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      price: number;
      place: string;
      bookingData: string;
      offerCode: string;
      date: string;
      pic: File;
      token: string;
      offerPercent: number;
      category?: string;
      duration?: string;
      maxGuests?: number;
    }) => createExperience(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ALL_EXPERIENCES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ADMIN_STATS] });
    },
  });
};

export const DeleteExperience = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; token: string }) => deleteExperience(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ALL_EXPERIENCES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ADMIN_STATS] });
    },
  });
};

export const UpdateExperience = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      price: number;
      place: string;
      bookingData: string;
      offerCode: string;
      date: string;
      pic: File | null;
      token: string;
      offerPercent: number;
      _id: string;
      category?: string;
      duration?: string;
      maxGuests?: number;
      removeOfferCode?: string;
    }) => updateExperience(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ALL_EXPERIENCES] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_EXPERIENCE_BY_ID, variables._id] });
    },
  });
};

export const UpdateAdminBookingStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      token: string;
      bookingId: string;
      bookingStatus: "confirmed" | "cancelled";
      reason?: string;
    }) => updateAdminBookingStatus(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ADMIN_BOOKINGS] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ADMIN_STATS] });
      queryClient.invalidateQueries({ queryKey: [KEYS.GET_ALL_EXPERIENCES] });
    },
  });
};

// Queries
export const GetUserByTokenQuery = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_USER_BY_TOKEN, token],
    queryFn: () => getUserDataByToken(token),
    enabled: Boolean(token),
  });
};

export const GetExperiencesByLimit = (
  filters: { search?: string; category?: string; sort?: string } = {}
) => {
  const { search = "", category = "all", sort = "newest" } = filters;
  return useInfiniteQuery({
    queryKey: [KEYS.GET_EXPERIENCES_BY_LIMIT, search, category, sort],
    queryFn: ({ pageParam = 1 }) =>
      getExperiences({ pageParam, search, category, sort }),
    getNextPageParam: (lastPage) => lastPage?.nextPage,
  });
};

export const GetExperienceById = (id: string) => {
  return useQuery({
    queryKey: [KEYS.GET_EXPERIENCE_BY_ID, id],
    queryFn: () => getExperienceById({ id }),
    enabled: Boolean(id),
  });
};

export const GetExperienceEnrichment = (id: string) => {
  return useQuery({
    queryKey: [KEYS.GET_EXPERIENCE_ENRICHMENT, id],
    queryFn: () => fetchExperienceEnrichment(id),
    enabled: Boolean(id),
    staleTime: 10 * 60 * 1000,
  });
};

export const GetMapListings = () => {
  return useQuery({
    queryKey: [KEYS.GET_MAP_LOCATIONS],
    queryFn: () => fetchVerifiedMapListings(),
    staleTime: 5 * 60 * 1000,
  });
};

export const GetExperienceAvailability = (id: string) => {
  return useQuery({
    queryKey: [KEYS.GET_EXPERIENCE_AVAILABILITY, id],
    queryFn: () => getExperienceAvailability({ id }),
    enabled: Boolean(id),
  });
};

export const GetAllExperiences = () => {
  return useQuery({
    queryKey: [KEYS.GET_ALL_EXPERIENCES],
    queryFn: () => getAllExperiences(),
  });
};

export const GetExperienceBySearchVal = (
  searchVal: string,
  sort: string = "newest",
  category: string = "all",
  minPrice?: number,
  maxPrice?: number
) => {
  return useQuery({
    queryKey: [KEYS.GET_EXPERIENCE_BY_SEARCH_VALUE, searchVal, sort, category, minPrice, maxPrice],
    queryFn: () => getSearchData(searchVal, sort, category, minPrice, maxPrice),
    enabled: Boolean(searchVal.trim() || (category && category !== "all") || minPrice || maxPrice),
  });
};

export const GetExperienceReviews = (id: string) => {
  return useQuery({
    queryKey: [KEYS.GET_EXPERIENCE_REVIEWS, id],
    queryFn: () => getExperienceReviews({ id }),
    enabled: Boolean(id),
  });
};

export const GetRelatedExperiences = (id: string) => {
  return useQuery({
    queryKey: [KEYS.GET_RELATED_EXPERIENCES, id],
    queryFn: () => getRelatedExperiences({ id }),
    enabled: Boolean(id),
  });
};

export const GetRecommendations = (token?: string) => {
  return useQuery({
    queryKey: [KEYS.GET_RECOMMENDATIONS, Boolean(token)],
    queryFn: () => getPersonalizedRecommendations(token),
  });
};

export const GetUserDashboard = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_USER_DASHBOARD, token],
    queryFn: () => getUserDashboard({ token }),
    enabled: Boolean(token),
  });
};

export const GetSavedExperiences = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_SAVED_EXPERIENCES, token],
    queryFn: () => getSavedExperiences({ token }),
    enabled: Boolean(token),
  });
};

export const GetUserPurchases = (
  token: string,
  filters: { status?: string; search?: string; sort?: string } = {}
) => {
  const { status = "all", search = "", sort = "newest" } = filters;
  return useQuery({
    queryKey: [KEYS.GET_USER_PURCHASES, token, status, search, sort],
    queryFn: () => getUserPurchases({ token, status, search, sort }),
    enabled: Boolean(token),
  });
};

export const GetBookingDetails = (token: string, bookingId: string) => {
  return useQuery({
    queryKey: [KEYS.GET_BOOKING_DETAILS, bookingId],
    queryFn: () => getBookingDetails({ token, bookingId }),
    enabled: Boolean(token && bookingId),
  });
};

export const GetUserNotifications = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_USER_NOTIFICATIONS, token],
    queryFn: () => getUserNotifications({ token }),
    enabled: Boolean(token),
    refetchInterval: 60 * 1000,
  });
};

export const GetAdminStats = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_ADMIN_STATS, token],
    queryFn: () => getAdminStats({ token }),
    enabled: Boolean(token),
  });
};

export const GetAdminBookings = (
  token: string,
  filters: { status?: string; search?: string } = {}
) => {
  const { status = "all", search = "" } = filters;
  return useQuery({
    queryKey: [KEYS.GET_ADMIN_BOOKINGS, token, status, search],
    queryFn: () => getAdminBookings({ token, status, search }),
    enabled: Boolean(token),
  });
};

export const GetAdminUsers = (token: string) => {
  return useQuery({
    queryKey: [KEYS.GET_ADMIN_USERS, token],
    queryFn: () => getAdminUsers({ token }),
    enabled: Boolean(token),
  });
};
