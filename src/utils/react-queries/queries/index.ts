import axios from "axios";
import { config } from "../../../config";
import type { IUser } from "../../../features/authSlice";

const authHeader = (token: string) => ({
  Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
});

const signup = async ({
  username,
  email,
  password,
}: {
  username: string;
  email: string;
  password: string;
}) => {
  const data = await axios.post(`${config.backendUrl}/api/v1/users/signup`, {
    username,
    email,
    password,
  });
  return data.data.data;
};

const signin = async ({ email, password }: { email: string; password: string }) => {
  const data = await axios.post(`${config.backendUrl}/api/v1/users/signin`, {
    email,
    password,
  });
  return data.data.data;
};

const getUserDataByToken = async (token: string) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/users/user/data`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const updateUserProfile = async ({
  token,
  username,
  phone,
  bio,
}: {
  token: string;
  username?: string;
  phone?: string;
  bio?: string;
}) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/user/profile`,
    { username, phone, bio },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const changeUserPassword = async ({
  token,
  currentPassword,
  newPassword,
}: {
  token: string;
  currentPassword: string;
  newPassword: string;
}) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/user/password`,
    { currentPassword, newPassword },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getExperiences = async ({
  pageParam,
  search = "",
  category = "all",
  sort = "newest",
}: {
  pageParam: number;
  search?: string;
  category?: string;
  sort?: string;
}) => {
  const params = new URLSearchParams({
    page: String(pageParam),
    limit: "8",
  });
  if (search.trim()) params.set("search", search.trim());
  if (category && category !== "all") params.set("category", category);
  if (sort) params.set("sort", sort);

  const res = await axios.get(
    `${config.backendUrl}/api/v1/experiences/limit/experiences?${params.toString()}`
  );
  return res.data?.data;
};

const getExperienceById = async ({ id }: { id: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/experiences/${id}`);
  return res.data?.data;
};

const getExperienceAvailability = async ({ id }: { id: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/experiences/${id}/availability`);
  return res.data?.data;
};

const validatePromo = async ({
  token,
  offerCode,
  experienceId,
}: {
  token: string;
  offerCode: string;
  experienceId: string;
}) => {
  const res = await axios.post(
    `${config.backendUrl}/api/v1/experiences/promo/validate`,
    { offerCode, experienceId },
    { headers: authHeader(token) }
  );
  return res.data.data;
};

const reportPaymentFailure = async ({
  token,
  razorpay_order_id,
  reason,
}: {
  token: string;
  razorpay_order_id: string;
  reason: string;
}) => {
  try {
    await axios.post(
      `${config.backendUrl}/api/v1/experiences/payment/failure`,
      { razorpay_order_id, reason },
      { headers: authHeader(token) }
    );
  } catch {
    // Non-blocking failure log
  }
};

const payNow = async ({
  token,
  user,
  experienceId,
  date,
  timings,
  quantity,
  offerCode,
  guestName,
  guestEmail,
  guestPhone,
}: {
  token: string;
  amount: number;
  user: IUser;
  experienceId: string;
  date: Date | string;
  timings: string;
  quantity: number;
  offerCode?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
}): Promise<{ bookingId: string; bookingRef: string }> => {
  const response = await axios.post(
    `${config.backendUrl}/api/v1/experiences/payment/order`,
    {
      experienceId,
      date,
      timings,
      quantity,
      offerCode: offerCode || undefined,
      guestName,
      guestEmail,
      guestPhone,
    },
    {
      headers: {
        "Content-Type": "application/json",
        ...authHeader(token),
      },
    }
  );

  const order = response.data?.data?.order;
  const bookingId = response.data?.data?.bookingId as string;
  const bookingRef = response.data?.data?.bookingRef as string;

  if (!order?.id) {
    throw new Error("Could not initialize payment order");
  }

  return new Promise<{ bookingId: string; bookingRef: string }>((resolve, reject) => {
    let attempts = 0;
    const maxAttempts = 80; // 8 seconds max wait for Razorpay SDK

    const checkRazorpay = () => {
      if (window.Razorpay) {
        let settled = false;
        const options = {
          key: config.razorPayApiKeyId,
          amount: order.amount,
          currency: order.currency || "INR",
          name: "BookIt Experiences",
          description: `Booking ${bookingRef || ""}`.trim(),
          order_id: order.id,
          handler: async (rzpResponse: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const res = await axios.post(
                `${config.backendUrl}/api/v1/experiences/order/validate`,
                { ...rzpResponse },
                {
                  headers: {
                    "Content-Type": "application/json",
                    ...authHeader(token),
                  },
                }
              );

              if (!res.data?.success) {
                if (!settled) {
                  settled = true;
                  reject(new Error(res.data?.message || "Payment verification failed"));
                }
                return;
              }

              const confirmedBooking = res.data?.data?.booking;
              if (!settled) {
                settled = true;
                resolve({
                  bookingId: confirmedBooking?._id || bookingId,
                  bookingRef: confirmedBooking?.bookingRef || bookingRef,
                });
              }
            } catch (error) {
              if (!settled) {
                settled = true;
                reject(error);
              }
            }
          },
          prefill: {
            name: guestName || user.username || "",
            email: guestEmail || user.email || "",
            contact: guestPhone || user.phone || "",
          },
          theme: {
            color: "#F59E0B",
          },
          modal: {
            ondismiss: () => {
              void reportPaymentFailure({
                token,
                razorpay_order_id: order.id,
                reason: "Payment modal dismissed by user",
              });
              if (!settled) {
                settled = true;
                reject(new Error("Payment was cancelled before completion."));
              }
            },
          },
        };

        const rzp = new window.Razorpay(options);

        rzp.on("payment.failed", (failRes: { error?: { description?: string } }) => {
          const reason = failRes?.error?.description || "Payment declined or failed";
          void reportPaymentFailure({
            token,
            razorpay_order_id: order.id,
            reason,
          });
          if (!settled) {
            settled = true;
            reject(new Error(reason));
          }
        });

        rzp.open();
      } else if (attempts < maxAttempts) {
        attempts += 1;
        setTimeout(checkRazorpay, 100);
      } else {
        reject(new Error("Razorpay checkout SDK failed to load. Please refresh and try again."));
      }
    };

    checkRazorpay();
  });
};

const createBooking = async (params: {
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
}): Promise<{ bookingId: string; bookingRef: string }> => {
  return payNow(params);
};

const getSearchData = async (
  searchVal: string,
  sort: string = "newest",
  category: string = "all",
  minPrice?: number,
  maxPrice?: number
) => {
  const params = new URLSearchParams({ sort });
  if (searchVal.trim()) params.set("search", searchVal.trim());
  if (category && category !== "all") params.set("category", category);
  if (minPrice !== undefined && minPrice > 0) params.set("minPrice", String(minPrice));
  if (maxPrice !== undefined && maxPrice > 0) params.set("maxPrice", String(maxPrice));

  if (!searchVal.trim() && category === "all" && !minPrice && !maxPrice) {
    return { experiences: [] };
  }
  const res = await axios.get(
    `${config.backendUrl}/api/v1/experiences/search/all?${params.toString()}`
  );
  return res.data.data;
};

const getExperienceReviews = async ({
  id,
  rating,
  verifiedOnly,
  withCommentsOnly,
  search,
  sort,
}: {
  id: string;
  rating?: number;
  verifiedOnly?: boolean;
  withCommentsOnly?: boolean;
  search?: string;
  sort?: "newest" | "oldest" | "highest" | "lowest";
}) => {
  const params = new URLSearchParams();
  if (typeof rating === "number") params.set("rating", String(rating));
  if (verifiedOnly) params.set("verifiedOnly", "true");
  if (withCommentsOnly) params.set("withCommentsOnly", "true");
  if (search && search.trim()) params.set("search", search.trim());
  if (sort) params.set("sort", sort);

  const qs = params.toString();
  const res = await axios.get(
    `${config.backendUrl}/api/v1/experiences/${id}/reviews${qs ? `?${qs}` : ""}`
  );
  return res.data?.data;
};

const addOrUpdateReview = async ({
  token,
  experienceId,
  rating,
  comment,
}: {
  token: string;
  experienceId: string;
  rating: number;
  comment: string;
}) => {
  const res = await axios.post(
    `${config.backendUrl}/api/v1/experiences/${experienceId}/reviews`,
    { rating, comment },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getRelatedExperiences = async ({ id }: { id: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/experiences/${id}/related`);
  return res.data?.data;
};

const getPersonalizedRecommendations = async (token?: string) => {
  const res = await axios.get(
    `${config.backendUrl}/api/v1/experiences/recommendations/personalized`,
    token ? { headers: authHeader(token) } : undefined
  );
  return res.data?.data;
};

const rescheduleUserBooking = async ({
  token,
  bookingId,
  date,
  timings,
}: {
  token: string;
  bookingId: string;
  date: string;
  timings: string;
}) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/bookings/${bookingId}/reschedule`,
    { date, timings },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const toggleSavedExperience = async ({
  token,
  experienceId,
}: {
  token: string;
  experienceId: string;
}) => {
  const res = await axios.post(
    `${config.backendUrl}/api/v1/users/saved/${experienceId}`,
    {},
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getSavedExperiences = async ({ token }: { token: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/users/saved`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const recordRecentlyViewed = async ({
  token,
  experienceId,
}: {
  token: string;
  experienceId: string;
}) => {
  const res = await axios.post(
    `${config.backendUrl}/api/v1/users/recently-viewed/${experienceId}`,
    {},
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getUserDashboard = async ({ token }: { token: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/users/dashboard`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const adminSignin = async ({ email, password }: { email: string; password: string }) => {
  const res = await axios.post(`${config.backendUrl}/api/v1/admins/signin`, {
    email,
    password,
  });
  return res.data?.data;
};

const getAllExperiences = async () => {
  const res = await axios.get(`${config.backendUrl}/api/v1/experiences`);
  return res.data.data;
};

const createExperience = async (data: {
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
}) => {
  const { token, ...payload } = data;
  const res = await axios.post(`${config.backendUrl}/api/v1/experiences/create`, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
      ...authHeader(token),
    },
  });
  return res.data.data;
};

const deleteExperience = async (data: { token: string; id: string }) => {
  const res = await axios.delete(`${config.backendUrl}/api/v1/experiences/delete/${data.id}`, {
    headers: authHeader(data.token),
  });
  return res.data?.data;
};

const updateExperience = async (data: {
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
}) => {
  const { token, _id, ...payload } = data;
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }
  });

  const res = await axios.patch(
    `${config.backendUrl}/api/v1/experiences/update/${_id}`,
    formData,
    {
      headers: {
        ...authHeader(token),
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return res.data.data;
};

const getUserPurchases = async ({
  token,
  status = "all",
  search = "",
  sort = "newest",
}: {
  token: string;
  status?: string;
  search?: string;
  sort?: string;
}) => {
  const params = new URLSearchParams({ status, sort });
  if (search.trim()) params.set("search", search.trim());

  const res = await axios.get(
    `${config.backendUrl}/api/v1/users/user/purchases?${params.toString()}`,
    { headers: authHeader(token) }
  );
  return res.data.data;
};

const getBookingDetails = async ({
  token,
  bookingId,
}: {
  token: string;
  bookingId: string;
}) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/users/bookings/${bookingId}`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const cancelUserBooking = async ({
  token,
  bookingId,
  reason,
}: {
  token: string;
  bookingId: string;
  reason?: string;
}) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/bookings/${bookingId}/cancel`,
    { reason },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getUserNotifications = async ({ token }: { token: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/users/notifications`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const markNotificationRead = async ({ token, id }: { token: string; id: string }) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/notifications/${id}/read`,
    {},
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const markAllNotificationsRead = async ({ token }: { token: string }) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/users/notifications/read-all`,
    {},
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getAdminStats = async ({ token }: { token: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/admins/stats`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

const getAdminBookings = async ({
  token,
  status = "all",
  search = "",
}: {
  token: string;
  status?: string;
  search?: string;
}) => {
  const params = new URLSearchParams({ status });
  if (search.trim()) params.set("search", search.trim());
  const res = await axios.get(
    `${config.backendUrl}/api/v1/admins/bookings?${params.toString()}`,
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const updateAdminBookingStatus = async ({
  token,
  bookingId,
  bookingStatus,
  reason,
}: {
  token: string;
  bookingId: string;
  bookingStatus: "confirmed" | "cancelled";
  reason?: string;
}) => {
  const res = await axios.patch(
    `${config.backendUrl}/api/v1/admins/bookings/${bookingId}/status`,
    { bookingStatus, reason },
    { headers: authHeader(token) }
  );
  return res.data?.data;
};

const getAdminUsers = async ({ token }: { token: string }) => {
  const res = await axios.get(`${config.backendUrl}/api/v1/admins/users`, {
    headers: authHeader(token),
  });
  return res.data?.data;
};

export {
  signup,
  signin,
  getUserDataByToken,
  updateUserProfile,
  changeUserPassword,
  getExperiences,
  getExperienceById,
  getExperienceAvailability,
  validatePromo,
  createBooking,
  getSearchData,
  getExperienceReviews,
  addOrUpdateReview,
  getRelatedExperiences,
  getPersonalizedRecommendations,
  rescheduleUserBooking,
  toggleSavedExperience,
  getSavedExperiences,
  recordRecentlyViewed,
  getUserDashboard,
  adminSignin,
  getAllExperiences,
  createExperience,
  deleteExperience,
  updateExperience,
  getUserPurchases,
  getBookingDetails,
  cancelUserBooking,
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getAdminStats,
  getAdminBookings,
  updateAdminBookingStatus,
  getAdminUsers,
};
