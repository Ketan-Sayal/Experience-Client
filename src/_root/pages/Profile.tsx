import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import {
  User,
  Mail,
  Phone,
  Shield,
  ShoppingBag,
  CheckCircle2,
  Save,
  KeyRound,
  FileText,
  Heart,
  Clock,
  CreditCard,
  Calendar,
  Ticket,
  IndianRupee,
  Eye,
  XCircle,
  Sparkles,
} from "lucide-react";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { useAppSelector } from "../../hooks/useRootState";
import { login } from "../../features/authSlice";
import {
  ChangePasswordMutation,
  GetUserDashboard,
  UpdateProfileMutation,
} from "../../utils/react-queries/queries/query-mutations";
import Button from "../../components/Button";
import Input from "../../components/Input";
import TextArea from "../../components/TextArea";
import Card from "../../components/Card";

interface ProfileInputs {
  username: string;
  phone: string;
  bio: string;
}

interface PasswordInputs {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type DashboardTab = "upcoming" | "previous" | "cancelled" | "payments" | "saved" | "recent" | "settings";

const Profile = () => {
  const token = Cookies.get("auth-booklit-token") || "";
  const user = useAppSelector((state) => state.auth).value;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DashboardTab>("upcoming");

  const { data: dashboardData, isLoading } = GetUserDashboard(token);
  const { mutateAsync: updateProfile, isPending: isSavingProfile } = UpdateProfileMutation();
  const { mutateAsync: changePassword, isPending: isSavingPassword } = ChangePasswordMutation();

  const profileForm = useForm<ProfileInputs>({
    values: {
      username: user?.username || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
    },
  });

  const passwordForm = useForm<PasswordInputs>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (!token || user._id === null) {
    return <Navigate to="/login" replace />;
  }

  const stats = dashboardData?.stats || {
    totalBookings: 0,
    upcomingCount: 0,
    previousCount: 0,
    cancelledCount: 0,
    savedCount: 0,
    totalSpent: 0,
  };

  const upcomingBookings = dashboardData?.upcomingBookings || [];
  const previousBookings = dashboardData?.previousBookings || [];
  const cancelledBookings = dashboardData?.cancelledBookings || [];
  const paymentHistory = dashboardData?.paymentHistory || [];
  const savedExperiences = dashboardData?.savedExperiences || [];
  const recentlyViewed = dashboardData?.recentlyViewed || [];
  const recommendations = dashboardData?.recommendations || [];

  const onSaveProfile = async (data: ProfileInputs) => {
    try {
      const res = await updateProfile({
        token,
        username: data.username.trim(),
        phone: data.phone.trim(),
        bio: data.bio.trim(),
      });
      if (res?.user) {
        dispatch(login(res.user));
      }
      toast.success("Profile updated successfully");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  const onChangePassword = async (data: PasswordInputs) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      await changePassword({
        token,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      passwordForm.reset();
      toast.success("Password updated successfully");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  const renderBookingRows = (list: typeof upcomingBookings, emptyMessage: string) => {
    if (isLoading) {
      return <div className="py-12 text-center text-xs text-gray-500">Loading dashboard...</div>;
    }
    if (!list.length) {
      return (
        <div className="py-12 text-center flex flex-col items-center gap-3 text-xs sm:text-sm text-gray-500">
          <ShoppingBag className="w-8 h-8 text-amber-500/60" />
          <p>{emptyMessage}</p>
          <Button variant="outline" text="Explore Experiences" onClick={() => navigate("/")} />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map(
          (b: {
            _id: string;
            bookingRef: string;
            date: string;
            timings: string;
            quantity: number;
            totalAmount: number;
            bookingStatus: string;
            paymentStatus: string;
            experience?: { _id?: string; title?: string; place?: string; pic?: string };
          }) => (
            <div
              key={b._id}
              className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/70 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {b.experience?.pic && (
                  <img
                    src={b.experience.pic}
                    alt={b.experience.title || "Experience"}
                    className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">
                    {b.bookingRef}
                  </span>
                  <h4 className="text-sm font-bold text-gray-950 dark:text-white truncate">
                    {b.experience?.title || "Experience"}
                  </h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3 h-3 text-amber-500" />
                    {new Date(b.date).toLocaleDateString()} • {b.timings} • {b.quantity} guest(s)
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <span className="text-sm font-extrabold text-gray-950 dark:text-white">
                  ₹{b.totalAmount}
                </span>
                {b.bookingStatus === "confirmed" ? (
                  <Button
                    variant="outline"
                    padding="px-2.5 py-1"
                    text="Pass"
                    startIcon={<Ticket className="w-3 h-3 text-amber-500" />}
                    onClick={() => navigate(`/confirm/${b._id}`)}
                  />
                ) : (
                  <span className="text-[11px] font-semibold uppercase text-gray-400">
                    {b.bookingStatus}
                  </span>
                )}
              </div>
            </div>
          )
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* User Dashboard Header & KPIs */}
        <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center text-2xl font-black uppercase shadow-lg shadow-amber-500/20">
                {user.username?.charAt(0) || "U"}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-gray-950 dark:text-white">
                  {user.username}'s Traveler Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-amber-500" />
                  {user.email}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              text="Manage All Bookings"
              startIcon={<ShoppingBag className="w-4 h-4 text-amber-500" />}
              onClick={() => navigate("/purchases")}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Upcoming</span>
              </div>
              <p className="text-lg font-extrabold text-gray-950 dark:text-white mt-0.5">
                {stats.upcomingCount}
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Completed</span>
              </div>
              <p className="text-lg font-extrabold text-gray-950 dark:text-white mt-0.5">
                {stats.previousCount}
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <XCircle className="w-3.5 h-3.5 text-gray-400" />
                <span>Cancelled</span>
              </div>
              <p className="text-lg font-extrabold text-gray-950 dark:text-white mt-0.5">
                {stats.cancelledCount}
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span>Saved</span>
              </div>
              <p className="text-lg font-extrabold text-gray-950 dark:text-white mt-0.5">
                {stats.savedCount}
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
                <span>Total Spent</span>
              </div>
              <p className="text-lg font-extrabold text-gray-950 dark:text-white mt-0.5">
                ₹{Number(stats.totalSpent || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          {/* Dashboard Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto thin-scrollbar pt-1">
            {[
              { id: "upcoming" as DashboardTab, label: "Upcoming", icon: Calendar },
              { id: "previous" as DashboardTab, label: "Previous", icon: Clock },
              { id: "cancelled" as DashboardTab, label: "Cancelled", icon: XCircle },
              { id: "payments" as DashboardTab, label: "Payment History", icon: CreditCard },
              { id: "saved" as DashboardTab, label: "Saved", icon: Heart },
              { id: "recent" as DashboardTab, label: "Recently Viewed", icon: Eye },
              { id: "settings" as DashboardTab, label: "Profile Settings", icon: User },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "bg-amber-500 text-slate-950 shadow-sm"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === "upcoming" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4">
              Upcoming Confirmed Trips
            </h2>
            {renderBookingRows(upcomingBookings, "No upcoming bookings scheduled yet.")}
          </div>
        )}

        {activeTab === "previous" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4">
              Past Experiences
            </h2>
            {renderBookingRows(previousBookings, "No completed past bookings yet.")}
          </div>
        )}

        {activeTab === "cancelled" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4">
              Cancelled Reservations
            </h2>
            {renderBookingRows(cancelledBookings, "You have no cancelled bookings.")}
          </div>
        )}

        {activeTab === "payments" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-amber-500" />
              Payment & Transaction History
            </h2>
            {paymentHistory.length > 0 ? (
              <div className="overflow-x-auto thin-scrollbar">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 text-xs uppercase">
                      <th className="py-3 pr-4">Booking Ref</th>
                      <th className="py-3 pr-4">Experience</th>
                      <th className="py-3 pr-4">Razorpay IDs</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 pr-4">Payment</th>
                      <th className="py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {paymentHistory.map(
                      (p: {
                        _id: string;
                        bookingRef: string;
                        experience?: { title?: string };
                        razorpayOrderId?: string;
                        razorpayPaymentId?: string;
                        totalAmount: number;
                        paymentStatus: string;
                        createdAt: string;
                      }) => (
                        <tr key={p._id}>
                          <td className="py-3 pr-4 font-mono font-bold">{p.bookingRef}</td>
                          <td className="py-3 pr-4 max-w-[180px] truncate">
                            {p.experience?.title || "—"}
                          </td>
                          <td className="py-3 pr-4 font-mono text-[11px] text-gray-500">
                            <div>Order: {p.razorpayOrderId || "—"}</div>
                            <div>Pay: {p.razorpayPaymentId || "—"}</div>
                          </td>
                          <td className="py-3 pr-4 font-bold">₹{p.totalAmount}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                p.paymentStatus === "paid"
                                  ? "bg-emerald-500/10 text-emerald-600"
                                  : p.paymentStatus === "refunded"
                                  ? "bg-sky-500/10 text-sky-600"
                                  : p.paymentStatus === "failed"
                                  ? "bg-red-500/10 text-red-600"
                                  : "bg-amber-500/10 text-amber-600"
                              }`}
                            >
                              {p.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3 text-gray-500 whitespace-nowrap">
                            {new Date(p.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-10 text-center text-xs sm:text-sm text-gray-500">
                No payment transactions recorded yet.
              </p>
            )}
          </div>
        )}

        {activeTab === "saved" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500" />
              Saved Experiences ({savedExperiences.length})
            </h2>
            {savedExperiences.length > 0 ? (
              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {savedExperiences.map(
                  (exp: {
                    _id: string;
                    title: string;
                    pic: string;
                    place: string;
                    price: number;
                    category?: string;
                    duration?: string;
                    averageRating?: number;
                    reviewCount?: number;
                    description: string;
                  }) => (
                    <Card
                      key={exp._id}
                      _id={exp._id}
                      title={exp.title}
                      pic={exp.pic}
                      place={exp.place}
                      price={exp.price}
                      category={exp.category}
                      duration={exp.duration}
                      averageRating={exp.averageRating}
                      reviewCount={exp.reviewCount}
                      description={exp.description}
                    />
                  )
                )}
              </div>
            ) : (
              <p className="py-10 text-center text-xs sm:text-sm text-gray-500">
                Tap the heart icon on any experience to save it for later.
              </p>
            )}
          </div>
        )}

        {activeTab === "recent" && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4 flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-500" />
              Recently Viewed Listings
            </h2>
            {recentlyViewed.length > 0 ? (
              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {recentlyViewed.map(
                  (exp: {
                    _id: string;
                    title: string;
                    pic: string;
                    place: string;
                    price: number;
                    category?: string;
                    duration?: string;
                    averageRating?: number;
                    reviewCount?: number;
                    description: string;
                  }) => (
                    <Card
                      key={exp._id}
                      _id={exp._id}
                      title={exp.title}
                      pic={exp.pic}
                      place={exp.place}
                      price={exp.price}
                      category={exp.category}
                      duration={exp.duration}
                      averageRating={exp.averageRating}
                      reviewCount={exp.reviewCount}
                      description={exp.description}
                    />
                  )
                )}
              </div>
            ) : (
              <p className="py-10 text-center text-xs sm:text-sm text-gray-500">
                Experiences you explore will appear here automatically.
              </p>
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              className="lg:col-span-7 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-sm flex flex-col gap-5"
            >
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" />
                Personal Details
              </h2>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Display Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    className="pl-10"
                    {...profileForm.register("username", {
                      required: "Username is required",
                      minLength: { value: 2, message: "At least 2 characters" },
                    })}
                  />
                </div>
                {profileForm.formState.errors.username && (
                  <span className="text-xs text-red-500">
                    {profileForm.formState.errors.username.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="pl-10"
                    {...profileForm.register("phone")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-500" />
                  Travel Bio / Preferences
                </label>
                <TextArea
                  rows={3}
                  placeholder="Tell hosts about your travel interests, dietary notes, etc."
                  {...profileForm.register("bio")}
                />
              </div>

              <Button
                type="submit"
                text="Save Changes"
                loading={isSavingProfile}
                loadingText="Saving..."
                startIcon={<Save className="w-4 h-4" />}
                className="w-full sm:w-fit px-6"
              />
            </form>

            <form
              onSubmit={passwordForm.handleSubmit(onChangePassword)}
              className="lg:col-span-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-sm flex flex-col gap-4"
            >
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-500" />
                Security & Password
              </h2>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Current Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  {...passwordForm.register("currentPassword", {
                    required: "Current password is required",
                  })}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <span className="text-xs text-red-500">
                    {passwordForm.formState.errors.currentPassword.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  New Password
                </label>
                <Input
                  type="password"
                  placeholder="Minimum 6 characters"
                  {...passwordForm.register("newPassword", {
                    required: "New password is required",
                    minLength: { value: 6, message: "Minimum 6 characters" },
                  })}
                />
                {passwordForm.formState.errors.newPassword && (
                  <span className="text-xs text-red-500">
                    {passwordForm.formState.errors.newPassword.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Confirm New Password
                </label>
                <Input
                  type="password"
                  placeholder="Re-enter new password"
                  {...passwordForm.register("confirmPassword", {
                    required: "Please confirm your new password",
                  })}
                />
              </div>

              <Button
                type="submit"
                variant="secondary"
                text="Update Password"
                loading={isSavingPassword}
                loadingText="Updating..."
                startIcon={<KeyRound className="w-4 h-4" />}
                className="mt-2"
              />
            </form>
          </div>
        )}

        {/* Personalized Recommendations */}
        {recommendations.length > 0 && (
          <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-950 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Recommended For You
            </h2>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.map(
                (exp: {
                  _id: string;
                  title: string;
                  pic: string;
                  place: string;
                  price: number;
                  category?: string;
                  duration?: string;
                  averageRating?: number;
                  reviewCount?: number;
                  description: string;
                }) => (
                  <Card
                    key={`dash-rec-${exp._id}`}
                    _id={exp._id}
                    title={exp.title}
                    pic={exp.pic}
                    place={exp.place}
                    price={exp.price}
                    category={exp.category}
                    duration={exp.duration}
                    averageRating={exp.averageRating}
                    reviewCount={exp.reviewCount}
                    description={exp.description}
                  />
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
