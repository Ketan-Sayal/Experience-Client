import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import {
  ShoppingBag,
  Compass,
  Search,
  Calendar,
  Clock,
  Users,
  MapPin,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Ticket,
  ArrowUpDown,
  RefreshCw,
  CalendarClock,
} from "lucide-react";
import {
  CancelBookingMutation,
  GetExperienceAvailability,
  GetUserPurchases,
  RescheduleBookingMutation,
} from "../../utils/react-queries/queries/query-mutations";
import SearchPageSkeleton from "../../components/SearchPageSkeleton";
import Button from "../../components/Button";
import Input from "../../components/Input";
import ListingImage from "../../components/ListingImage";

interface BookingExperience {
  _id: string;
  title: string;
  place: string;
  price: number;
  pic: string;
  duration?: string;
}

interface BookingItem {
  _id: string;
  bookingRef: string;
  experience: BookingExperience | null;
  guestName: string;
  guestEmail: string;
  date: string;
  dateKey: string;
  timings: string;
  quantity: number;
  subtotal: number;
  discountAmount: number;
  serviceFee: number;
  totalAmount: number;
  promoCode?: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  bookingStatus: "pending" | "confirmed" | "cancelled";
  failureReason?: string;
  cancellationReason?: string;
  createdAt: string;
}

interface AvailabilitySlot {
  date: string;
  dateKey: string;
  timings: string[];
}

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "pending", label: "Pending" },
  { id: "cancelled", label: "Cancelled" },
  { id: "failed", label: "Payment Failed" },
];

const statusBadgeStyles = (bookingStatus: string, paymentStatus: string) => {
  if (bookingStatus === "confirmed") {
    return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25";
  }
  if (bookingStatus === "cancelled") {
    return "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/25";
  }
  if (paymentStatus === "failed") {
    return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25";
  }
  return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25";
};

const Purchases = () => {
  const token = Cookies.get("auth-booklit-token") || "";
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingItem | null>(null);
  const [newDateKey, setNewDateKey] = useState("");
  const [newTiming, setNewTiming] = useState("");

  const {
    isLoading,
    data: experienceData,
    isError,
    refetch,
  } = GetUserPurchases(token, {
    status: statusFilter,
    search: searchQuery,
    sort: sortBy,
  });

  const { data: availabilityData, isLoading: isLoadingSlots } = GetExperienceAvailability(
    rescheduleTarget?.experience?._id || ""
  );

  const { mutateAsync: cancelBooking, isPending: isCancelling } = CancelBookingMutation();
  const { mutateAsync: rescheduleBooking, isPending: isRescheduling } =
    RescheduleBookingMutation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return <SearchPageSkeleton />;
  }

  const bookings: BookingItem[] = experienceData?.bookings || [];
  const availableSlots: AvailabilitySlot[] = availabilityData?.availableSlots || [];
  const selectedSlotObj = availableSlots.find((s) => s.dateKey === newDateKey);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelBooking({
        token,
        bookingId: cancelTarget._id,
        reason: cancelReason.trim() || "Cancelled by guest",
      });
      toast.success(`Booking ${cancelTarget.bookingRef} cancelled`);
      setCancelTarget(null);
      setCancelReason("");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Unable to cancel booking");
    }
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleTarget || !newDateKey || !newTiming) {
      toast.error("Please select a new date and time slot");
      return;
    }
    try {
      await rescheduleBooking({
        token,
        bookingId: rescheduleTarget._id,
        date: newDateKey,
        timings: newTiming,
      });
      toast.success(`Booking ${rescheduleTarget.bookingRef} moved to ${newDateKey} at ${newTiming}`);
      setRescheduleTarget(null);
      setNewDateKey("");
      setNewTiming("");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Unable to reschedule booking");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                  Reschedule Booking
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {rescheduleTarget.experience?.title} •{" "}
                  <span className="font-mono">{rescheduleTarget.bookingRef}</span>
                </p>
              </div>
            </div>

            {isLoadingSlots ? (
              <p className="text-xs text-gray-500 py-4 text-center">Checking live availability...</p>
            ) : availableSlots.length === 0 ? (
              <p className="text-xs text-amber-600 bg-amber-500/10 rounded-xl p-3">
                No alternate open slots are currently available for this experience.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    1. Choose Available Date
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.dateKey}
                        type="button"
                        onClick={() => {
                          setNewDateKey(slot.dateKey);
                          setNewTiming("");
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          newDateKey === slot.dateKey
                            ? "bg-amber-500 text-slate-950 border-amber-500"
                            : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                        }`}
                      >
                        {new Date(slot.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedSlotObj && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      2. Choose Time Slot
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedSlotObj.timings.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setNewTiming(t)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            newTiming === t
                              ? "bg-amber-500 text-slate-950 border-amber-500"
                              : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                text="Close"
                onClick={() => {
                  setRescheduleTarget(null);
                  setNewDateKey("");
                  setNewTiming("");
                }}
              />
              <Button
                text="Confirm New Slot"
                disabled={!newDateKey || !newTiming}
                loading={isRescheduling}
                loadingText="Updating..."
                onClick={handleConfirmReschedule}
              />
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                  Cancel Booking?
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Reference: <span className="font-mono font-semibold">{cancelTarget.bookingRef}</span>
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
              Cancelling this reservation will release your{" "}
              <strong>{cancelTarget.timings}</strong> slot on{" "}
              <strong>{cancelTarget.dateKey}</strong>
              {cancelTarget.paymentStatus === "paid"
                ? " and initiate a refund for ₹" + cancelTarget.totalAmount + "."
                : "."}
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Reason (Optional)
              </label>
              <Input
                placeholder="e.g. Change of travel plans"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                text="Keep Booking"
                onClick={() => {
                  setCancelTarget(null);
                  setCancelReason("");
                }}
              />
              <Button
                variant="danger"
                text="Confirm Cancel"
                loading={isCancelling}
                loadingText="Cancelling..."
                onClick={handleConfirmCancel}
              />
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 border-b border-gray-200/80 dark:border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
                My Bookings & Passes
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Track payment status, reschedule upcoming dates, inspect digital passes, or cancel.
            </p>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold w-fit">
            {bookings.length} Booking{bookings.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Filters & Controls */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto thin-scrollbar pb-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  statusFilter === tab.id
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ref, place, title..."
                className="pl-9 py-2 text-xs sm:text-sm"
              />
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 text-gray-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort bookings"
                className="pl-8 pr-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="amount_desc">Highest Total</option>
                <option value="amount_asc">Lowest Total</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10">
        {isError ? (
          <div className="max-w-md mx-auto py-12 px-6 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 flex flex-col items-center gap-4">
            <AlertCircle className="w-10 h-10 text-red-500" />
            <h3 className="text-lg font-bold text-gray-950 dark:text-white">
              Could not load bookings
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Please check your connection and try again.
            </p>
            <Button
              text="Retry"
              onClick={() => refetch()}
              startIcon={<RefreshCw className="w-4 h-4" />}
            />
          </div>
        ) : bookings.length > 0 ? (
          <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
            {bookings.map((booking) => {
              const exp = booking.experience;
              const statusLabel =
                booking.bookingStatus === "confirmed"
                  ? "Confirmed"
                  : booking.bookingStatus === "cancelled"
                  ? "Cancelled"
                  : booking.paymentStatus === "failed"
                  ? "Payment Failed"
                  : "Pending Payment";

              return (
                <div
                  key={booking._id}
                  className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col sm:flex-row"
                >
                  <div
                    onClick={() => exp?._id && navigate(`/experience/details/${exp._id}`)}
                    className="sm:w-44 h-44 sm:h-auto flex-shrink-0 bg-gray-100 dark:bg-gray-800 relative cursor-pointer overflow-hidden"
                  >
                    <ListingImage
                      src={exp?.pic}
                      alt={exp?.title || "Experience"}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white font-mono text-[10px] font-bold">
                      {booking.bookingRef}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3
                            onClick={() => exp?._id && navigate(`/experience/details/${exp._id}`)}
                            className="text-base font-bold text-gray-950 dark:text-white truncate cursor-pointer hover:text-amber-500 transition-colors"
                          >
                            {exp?.title || "Experience"}
                          </h3>
                          {exp?.place && (
                            <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                              <MapPin className="w-3 h-3 text-amber-500" />
                              {exp.place}
                            </span>
                          )}
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap ${statusBadgeStyles(
                            booking.bookingStatus,
                            booking.paymentStatus
                          )}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-300 pt-1">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          <span>
                            {new Date(booking.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          <span>{booking.timings}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          <span>
                            {booking.quantity} Guest{booking.quantity > 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold text-gray-950 dark:text-white">
                          <span>₹{booking.totalAmount}</span>
                          <span className="text-[10px] font-normal uppercase text-gray-400">
                            ({booking.paymentStatus})
                          </span>
                        </div>
                      </div>

                      {booking.failureReason && booking.paymentStatus === "failed" && (
                        <p className="text-[11px] text-red-500 bg-red-500/5 border border-red-500/15 rounded-lg px-2.5 py-1.5">
                          {booking.failureReason}
                        </p>
                      )}
                      {booking.cancellationReason && booking.bookingStatus === "cancelled" && (
                        <p className="text-[11px] text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-lg px-2.5 py-1.5">
                          Reason: {booking.cancellationReason}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 flex-wrap">
                      {booking.bookingStatus === "confirmed" ? (
                        <>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              padding="px-3 py-1.5"
                              text="View Pass"
                              startIcon={<Ticket className="w-3.5 h-3.5 text-amber-500" />}
                              onClick={() => navigate(`/confirm/${booking._id}`)}
                            />
                            <Button
                              variant="secondary"
                              padding="px-3 py-1.5"
                              text="Reschedule"
                              startIcon={<CalendarClock className="w-3.5 h-3.5 text-amber-500" />}
                              onClick={() => {
                                setRescheduleTarget(booking);
                                setNewDateKey("");
                                setNewTiming("");
                              }}
                            />
                          </div>
                          <Button
                            variant="ghost"
                            padding="px-3 py-1.5"
                            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                            text="Cancel"
                            startIcon={<XCircle className="w-3.5 h-3.5" />}
                            onClick={() => setCancelTarget(booking)}
                          />
                        </>
                      ) : booking.bookingStatus === "pending" ? (
                        <div className="w-full flex items-center justify-between gap-2">
                          <span className="text-[11px] text-gray-500 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
                            Incomplete checkout
                          </span>
                          {exp?._id && (
                            <Button
                              padding="px-3 py-1.5"
                              text="Book Again"
                              onClick={() => navigate(`/experience/details/${exp._id}`)}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-full flex items-center justify-between">
                          <span className="text-[11px] text-gray-400">
                            Booked on {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                          {exp?._id && (
                            <Button
                              variant="outline"
                              padding="px-3 py-1.5"
                              text="Rebook"
                              onClick={() => navigate(`/experience/details/${exp._id}`)}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="max-w-lg mx-auto py-16 px-6 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {statusFilter === "all" && !searchQuery
                ? "No bookings found yet"
                : "No matching bookings"}
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              {statusFilter === "all" && !searchQuery
                ? "You haven't reserved any experiences yet. Browse our curated adventures and plan your next journey!"
                : "Try clearing your status filter or search term."}
            </p>
            {statusFilter !== "all" || searchQuery ? (
              <Button
                onClick={() => {
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
                variant="outline"
                text="Clear Filters"
              />
            ) : (
              <Button
                onClick={() => navigate("/")}
                text="Explore Experiences"
                className="mt-2 px-6 py-3 font-semibold shadow-md shadow-amber-500/20"
                startIcon={<Compass className="w-4 h-4" />}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Purchases;
