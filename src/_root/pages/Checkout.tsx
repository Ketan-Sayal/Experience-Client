import { Navigate, useNavigate, useParams } from "react-router-dom";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useAppSelector } from "../../hooks/useRootState";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { setDate } from "../../features/dateSlice";
import { setTime } from "../../features/timeSlice";
import { useForm, type SubmitHandler } from "react-hook-form";
import { setSubTotal } from "../../features/subTotalSlice";
import { resetQuantity } from "../../features/quantitySlice";
import { useState } from "react";
import Cookies from "js-cookie";
import {
  BookExperenceMutation,
  ValidatePromoMutation,
} from "../../utils/react-queries/queries/query-mutations";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import {
  ArrowLeft,
  ShieldCheck,
  Tag,
  Calendar,
  Clock,
  Users,
  Lock,
  Sparkles,
  CreditCard,
  User,
  Mail,
  Phone,
  CheckCircle2,
  X,
  AlertTriangle,
} from "lucide-react";
import ListingImage from "../../components/ListingImage";

interface GuestInputs {
  name: string;
  email: string;
  phone: string;
}

interface PromoInputs {
  promo_code: string;
}

const SERVICE_FEE = 59;

const Checkout = () => {
  const { mutateAsync: bookExperience, isPending: isLoadingBooking } = BookExperenceMutation();
  const { mutateAsync: validatePromo, isPending: isValidatingPromo } = ValidatePromoMutation();
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);
  const [paymentError, setPaymentError] = useState<string>("");
  const { id } = useParams();
  const date = useAppSelector((state) => state.date).value;
  const time = useAppSelector((state) => state.time).value;
  const quantity = useAppSelector((state) => state.quantity).value;
  const experience = useAppSelector((state) => state.experience).value;
  const user = useAppSelector((state) => state.auth).value;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const guestForm = useForm<GuestInputs>({
    defaultValues: {
      email: user?.email || "",
      name: user?.username || "",
      phone: user?.phone || "",
    },
  });

  const promoForm = useForm<PromoInputs>({
    defaultValues: {
      promo_code: "",
    },
  });

  if (!date || !time || !experience) {
    return <Navigate to={`/experience/details/${id}`} replace />;
  }

  const baseSubtotal = Math.max(0, experience.price * quantity);
  const discount = appliedPromo
    ? Math.round((baseSubtotal * appliedPromo.percent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, baseSubtotal - discount);
  const grandTotal = discountedSubtotal + SERVICE_FEE;

  const promoCodeSubmit: SubmitHandler<PromoInputs> = async (data) => {
    const code = data.promo_code?.trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a promo code");
      return;
    }

    const token = Cookies.get("auth-booklit-token") || "";
    if (!token || user._id === null) {
      toast.error("Please sign in to apply promo codes");
      return;
    }

    try {
      const res = await validatePromo({
        token,
        offerCode: code,
        experienceId: experience._id,
      });
      const percent = Number(res?.percentDiscount) || 0;
      const verifiedCode = res?.offerCode || code;
      setAppliedPromo({ code: verifiedCode, percent });
      dispatch(setSubTotal(Math.max(0, baseSubtotal - Math.round((baseSubtotal * percent) / 100))));
      toast.success(`Coupon ${verifiedCode} applied! (${percent}% off)`);
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Invalid or expired promo code");
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    promoForm.reset({ promo_code: "" });
    dispatch(setSubTotal(baseSubtotal));
    toast.info("Promo code removed");
  };

  const handlePaySubmit: SubmitHandler<GuestInputs> = async (guestData) => {
    setPaymentError("");
    const token = Cookies.get("auth-booklit-token") || "";
    if (!token || user._id === null) {
      toast.error("Please log in to finalize your booking");
      navigate("/login");
      return;
    }

    try {
      const res = await bookExperience({
        experienceId: experience._id,
        date,
        timings: time,
        token,
        amount: grandTotal,
        user,
        quantity,
        offerCode: appliedPromo?.code,
        guestName: guestData.name.trim(),
        guestEmail: guestData.email.trim(),
        guestPhone: guestData.phone.trim(),
      });

      if (!res?.bookingId) {
        const msg = "Payment was not completed. Please try again.";
        setPaymentError(msg);
        toast.error(msg);
        return;
      }

      dispatch(setDate(null));
      dispatch(setTime(""));
      dispatch(resetQuantity());
      toast.success("Booking confirmed!");
      navigate(`/confirm/${res.bookingId}`);
    } catch (error) {
      const err = error as AxiosError<{ message?: string }> | Error;
      const message =
        "response" in err && err.response?.data?.message
          ? err.response.data.message
          : err.message || "Payment processing failed";
      setPaymentError(message);
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      {/* Top Navigation */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5">
        <button
          onClick={() => {
            dispatch(setDate(null));
            dispatch(setTime(""));
            dispatch(setSubTotal(experience.price));
            dispatch(resetQuantity());
            navigate(`/experience/details/${id}`);
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Details</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Checkout Header with Progress Steps */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
            Checkout & Confirmation
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Review your reservation details and complete secure Razorpay payment.
          </p>

          <div className="flex items-center gap-1.5 sm:gap-4 mt-4 sm:mt-6 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden sm:inline">1. Choose Date & Time</span>
              <span className="sm:hidden text-[11px]">1. Date</span>
            </div>
            <div className="w-4 sm:w-8 h-px bg-gray-300 dark:bg-gray-700" />
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold">
              <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] flex-shrink-0">
                2
              </span>
              <span className="hidden sm:inline">2. Guest Info & Payment</span>
              <span className="sm:hidden text-[11px]">2. Info & Pay</span>
            </div>
            <div className="w-4 sm:w-8 h-px bg-gray-300 dark:bg-gray-700" />
            <div className="flex items-center gap-1.5 text-gray-400">
              <span className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center text-[10px] flex-shrink-0">
                3
              </span>
              <span className="hidden sm:inline">3. Confirmed Pass</span>
              <span className="sm:hidden text-[11px]">3. Pass</span>
            </div>
          </div>
        </div>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Guest Information Card */}
            <form
              id="checkout-guest-form"
              onSubmit={guestForm.handleSubmit(handlePaySubmit)}
              className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col gap-5"
            >
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" />
                Primary Guest Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="e.g. Rahul Sharma"
                      className="pl-10"
                      {...guestForm.register("name", {
                        required: "Full name is required",
                        minLength: { value: 2, message: "Enter at least 2 characters" },
                      })}
                    />
                  </div>
                  {guestForm.formState.errors.name?.message && (
                    <span className="text-xs text-red-500">
                      {guestForm.formState.errors.name.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="email"
                      placeholder="rahul@example.com"
                      className="pl-10"
                      {...guestForm.register("email", {
                        required: "Email is required",
                      })}
                    />
                  </div>
                  {guestForm.formState.errors.email?.message && (
                    <span className="text-xs text-red-500">
                      {guestForm.formState.errors.email.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="pl-10"
                    {...guestForm.register("phone")}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>Your digital booking pass will be available immediately upon confirmation.</span>
              </div>
            </form>

            {/* Promo Code Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col gap-4">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                Promo Code or Voucher
              </h2>

              <form
                onSubmit={promoForm.handleSubmit(promoCodeSubmit)}
                className="flex items-center gap-3"
              >
                <div className="flex-1 relative">
                  <Input
                    placeholder="Enter code (e.g. WELCOME10)"
                    {...promoForm.register("promo_code")}
                    disabled={Boolean(appliedPromo)}
                    className="uppercase tracking-wider font-semibold"
                  />
                </div>
                {appliedPromo ? (
                  <Button
                    type="button"
                    onClick={removePromo}
                    text="Remove"
                    variant="outline"
                    startIcon={<X className="w-4 h-4" />}
                  />
                ) : (
                  <Button
                    type="submit"
                    text="Apply Code"
                    variant="secondary"
                    loading={isValidatingPromo}
                    loadingText="Validating..."
                  />
                )}
              </form>

              {appliedPromo && (
                <div className="flex items-center justify-between text-xs font-semibold text-green-600 dark:text-green-400 bg-green-500/10 px-3 py-2 rounded-xl border border-green-500/20">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Promo <strong>{appliedPromo.code}</strong> ({appliedPromo.percent}% off) applied!
                    You save ₹{discount}.
                  </span>
                </div>
              )}
            </div>

            {paymentError && (
              <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs sm:text-sm text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-bold">Payment could not be completed</span>
                  <span>{paymentError}</span>
                </div>
              </div>
            )}

            {/* Security Notice */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60 text-xs text-gray-600 dark:text-gray-400">
              <Lock className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span>
                Payments are verified server-side via Razorpay HMAC-SHA256 signatures. We never store
                card details.
              </span>
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-gray-200 dark:border-gray-800 shadow-xl flex flex-col gap-5">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
                Order Summary
              </h2>

              <div className="flex gap-4 items-center p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/70 dark:border-gray-700/70">
                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                  <ListingImage
                    src={experience.pic}
                    alt={experience.title}
                    category={experience.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="text-sm font-bold text-gray-950 dark:text-white truncate">
                    {experience.title}
                  </h4>
                  <span className="text-xs text-gray-500 truncate">{experience.place}</span>
                  <span className="text-xs font-semibold text-amber-500 mt-1">
                    ₹{experience.price} / person
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 text-xs text-gray-700 dark:text-gray-300 py-2 border-y border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Calendar className="w-3.5 h-3.5" /> Date:
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {new Date(date).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Clock className="w-3.5 h-3.5" /> Time:
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{time}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Users className="w-3.5 h-3.5" /> Participants:
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {quantity} guest{quantity > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{baseSubtotal}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400 font-semibold">
                    <span>Promo ({appliedPromo?.code})</span>
                    <span>- ₹{discount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Taxes & Processing Fee</span>
                  <span>₹{SERVICE_FEE}</span>
                </div>

                <div className="h-px bg-gray-200 dark:bg-gray-800 my-1" />

                <div className="flex justify-between text-lg font-black text-gray-950 dark:text-white">
                  <span>Grand Total</span>
                  <span className="text-amber-500">₹{grandTotal}</span>
                </div>
              </div>

              <Button
                type="submit"
                form="checkout-guest-form"
                loading={isLoadingBooking}
                loadingText="Securing Booking..."
                className="w-full py-4 text-base font-bold shadow-xl shadow-amber-500/20"
                text={`Pay ₹${grandTotal} & Confirm`}
                startIcon={<CreditCard className="w-5 h-5" />}
              />

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                <span>Instant electronic pass stored in My Bookings</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
