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
import { BookExperenceMutation, ValidatePromoMutation } from "../../utils/react-queries/queries/query-mutations";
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
  CheckCircle2
} from "lucide-react";

interface Inputs {
  name: string;
  email: string;
  promo_code: string;
}

const Checkout = () => {
  const { mutateAsync: bookExperience, isPending: isLoadingBooking } = BookExperenceMutation();
  const { mutateAsync: validatePromo, isPending: isValidatingPromo } = ValidatePromoMutation();
  const [promoCode, setPromoCode] = useState("");
  const { id } = useParams();
  const date = useAppSelector((state) => state.date).value;
  const time = useAppSelector((state) => state.time).value;
  const subTotal = useAppSelector((state) => state.subTotal).value;
  const quantity = useAppSelector((state) => state.quantity).value;
  const experience = useAppSelector((state) => state.experience).value;
  const user = useAppSelector((state) => state.auth).value;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [prevSub] = useState(subTotal);
  const [discount, setDiscount] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    defaultValues: {
      email: user?.email || "",
      name: user?.username || "",
      promo_code: "",
    },
  });

  if (!date || !time || subTotal < 0 || !experience) {
    return <Navigate to={`/experience/details/${id}`} />;
  }

  const promoCodeSubmit: SubmitHandler<Inputs> = (data) => {
    const code = data.promo_code?.trim();
    if (!code) {
      toast.error("Please enter a promo code");
      return;
    }
    const offerData = experience.offerCodesData?.find(
      (offer) => offer.code.toLowerCase() === code.toLowerCase()
    );
    if (!offerData) {
      toast.error("Invalid offer code");
      return;
    }
    setPromoCode(offerData.code);
    const calculatedDiscount = Math.round((experience.price * offerData.offerPercent * quantity) / 100);
    setDiscount(calculatedDiscount);
    toast.success(`Coupon applied! Saved ₹${calculatedDiscount}`);
    dispatch(setSubTotal(Math.max(0, prevSub - calculatedDiscount)));
  };

  const payAmount = async () => {
    const token = Cookies.get("auth-booklit-token") || "";
    if (!token || user._id === null) {
      toast.error("Please log in to finalize your booking");
      navigate("/login");
      return;
    }
    try {
      if (discount > 0 && promoCode) {
        await validatePromo({ token, offerCode: promoCode, experienceId: experience._id });
      }

      const res = await bookExperience({
        experienceId: experience._id,
        date: new Date(date),
        timings: time,
        token,
        amount: subTotal + 59,
        user,
      });

      if (!res) {
        toast.error("Payment was not completed. Please try again.");
      } else {
        navigate(`/confirm/${res}`);
        toast.success("Booking confirmed!");
      }
    } catch (error) {
      setDiscount(0);
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Payment processing failed" };
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      
      {/* Top Navigation */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5">
        <button
          onClick={() => {
            dispatch(setDate(new Date()));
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
            Please review your booking details and provide participant contact information.
          </p>

          <div className="flex items-center gap-1.5 sm:gap-4 mt-4 sm:mt-6 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden sm:inline">1. Choose Date & Time</span>
              <span className="sm:hidden text-[11px]">1. Date</span>
            </div>
            <div className="w-4 sm:w-8 h-px bg-gray-300 dark:bg-gray-700" />
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold">
              <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] flex-shrink-0">2</span>
              <span className="hidden sm:inline">2. Guest Info & Payment</span>
              <span className="sm:hidden text-[11px]">2. Info & Pay</span>
            </div>
            <div className="w-4 sm:w-8 h-px bg-gray-300 dark:bg-gray-700" />
            <div className="flex items-center gap-1.5 text-gray-400">
              <span className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center text-[10px] flex-shrink-0">3</span>
              <span className="hidden sm:inline">3. Confirmed Pass</span>
              <span className="sm:hidden text-[11px]">3. Pass</span>
            </div>
          </div>
        </div>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Column (7 cols): Guest Form & Promo Code */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Guest Information Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col gap-5">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" />
                Primary Guest Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="e.g. Rahul Sharma"
                      className="pl-10"
                      {...register("name", {
                        required: { value: true, message: "Full name is required" },
                      })}
                    />
                  </div>
                  {errors.name?.message && (
                    <span className="text-xs text-red-500">{errors.name.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="email"
                      placeholder="rahul@example.com"
                      className="pl-10"
                      {...register("email", {
                        required: { value: true, message: "Email is required" },
                      })}
                    />
                  </div>
                  {errors.email?.message && (
                    <span className="text-xs text-red-500">{errors.email.message}</span>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>Your booking pass and itinerary will be emailed immediately after confirmation.</span>
              </div>
            </div>

            {/* Promo Code Card */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col gap-4">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                Promo Code or Voucher
              </h2>

              <form onSubmit={handleSubmit(promoCodeSubmit)} className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Enter code (e.g. WELCOME10)"
                    {...register("promo_code")}
                    className="uppercase tracking-wider font-semibold"
                  />
                </div>
                <Button
                  type="submit"
                  text="Apply Code"
                  variant="secondary"
                  loading={isValidatingPromo}
                  loadingText="Validating..."
                />
              </form>

              {discount > 0 && (
                <div className="flex items-center gap-2 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-500/10 px-3 py-2 rounded-xl border border-green-500/20">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Promo code applied! You save ₹{discount} on this reservation.</span>
                </div>
              )}
            </div>

            {/* Security Notice */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60 text-xs text-gray-600 dark:text-gray-400">
              <Lock className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span>Payments are encrypted with bank-level 256-bit SSL encryption. We never store your full card details.</span>
            </div>
          </div>

          {/* Right Column (5 cols): Order Summary Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-7 border border-gray-200 dark:border-gray-800 shadow-xl flex flex-col gap-5">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
                Order Summary
              </h2>

              {/* Experience Mini Card */}
              <div className="flex gap-4 items-center p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/70 dark:border-gray-700/70">
                <img
                  src={experience.pic}
                  alt={experience.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <h4 className="text-sm font-bold text-gray-950 dark:text-white truncate">
                    {experience.title}
                  </h4>
                  <span className="text-xs text-gray-500 truncate">{experience.place}</span>
                  <span className="text-xs font-semibold text-amber-500 mt-1">₹{experience.price} / person</span>
                </div>
              </div>

              {/* Booking Specifications */}
              <div className="flex flex-col gap-2.5 text-xs text-gray-700 dark:text-gray-300 py-2 border-y border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Calendar className="w-3.5 h-3.5" /> Date:
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {new Date(date).toLocaleString("en-US", {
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
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{quantity} guest(s)</span>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="flex flex-col gap-2 text-xs text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{prevSub}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400 font-semibold">
                    <span>Discount Coupon</span>
                    <span>- ₹{discount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Taxes & Processing Fee</span>
                  <span>₹59</span>
                </div>

                <div className="h-px bg-gray-200 dark:bg-gray-800 my-1" />

                <div className="flex justify-between text-lg font-black text-gray-950 dark:text-white">
                  <span>Grand Total</span>
                  <span className="text-amber-500">₹{subTotal + 59}</span>
                </div>
              </div>

              {/* Pay Button */}
              <Button
                onClick={payAmount}
                loading={isLoadingBooking}
                loadingText="Securing Booking..."
                className="w-full py-4 text-base font-bold shadow-xl shadow-amber-500/20"
                text={`Pay ₹${subTotal + 59} & Confirm`}
                startIcon={<CreditCard className="w-5 h-5" />}
              />

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                <span>Instant electronic voucher delivered to your email</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
