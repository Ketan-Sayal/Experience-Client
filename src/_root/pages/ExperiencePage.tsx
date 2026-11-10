import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import image from "../../assets/test.jpg";
import Button from "../../components/Button";
import BottomBar from "../../components/BottomBar";
import { GetExperienceById } from "../../utils/react-queries/queries/query-mutations";
import ExperiencePageSkeleton from "../../components/ExperiencePageSkeleton";
import { useAppSelector } from "../../hooks/useRootState";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { decrease, increase } from "../../features/quantitySlice";
import { setSubTotal } from "../../features/subTotalSlice";
import { setDate } from "../../features/dateSlice";
import { setTime } from "../../features/timeSlice";
import { setExperience } from "../../features/experienceSlice";
import { toast } from "sonner";
import { Experience3DViewer } from "../../components/3d/Experience3DViewer";
import { 
  ArrowLeft, 
  MapPin, 
  Users, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  CalendarCheck
} from "lucide-react";

const ExperiencePage = () => {
  const { id } = useParams();
  const { data: experienceData, isLoading } = GetExperienceById(id || "");
  const navigate = useNavigate();

  const quantity = useAppSelector((state) => state.quantity);
  const dispatch = useAppDispatch();
  const subtotal = useAppSelector((state) => state.subTotal);
  const date = useAppSelector((state) => state.date);
  const time = useAppSelector((state) => state.time);

  const exp = experienceData?.experience;
  const basePrice = parseInt(exp?.price) || 0;

  const setDateFn = (d: Date) => {
    dispatch(setDate(d));
  };
  const setTimeFn = (t: string) => {
    dispatch(setTime(t));
  };

  useEffect(() => {
    if (basePrice > 0) {
      dispatch(setSubTotal(basePrice * quantity.value));
    }
  }, [basePrice, quantity.value, dispatch]);

  if (isLoading) {
    return <ExperiencePageSkeleton />;
  }

  const handleIncrease = () => {
    if (date.value && time.value) {
      dispatch(increase());
      const newSub = (quantity.value + 1) * basePrice;
      dispatch(setSubTotal(newSub));
    } else {
      toast.error("Please select a date and time slot first");
    }
  };

  const handleDecrease = () => {
    if (quantity.value > 1 && date.value && time.value) {
      dispatch(decrease());
      const newSub = (quantity.value - 1) * basePrice;
      dispatch(setSubTotal(newSub));
    } else if (quantity.value <= 1) {
      toast.info("Minimum 1 participant required");
    } else {
      toast.error("Please select a date and time slot first");
    }
  };

  const isBookingReady = Boolean(date.value && time.value);
  const calculatedTotal = (subtotal.value > 0 ? subtotal.value : basePrice) + 59;

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-16">
      
      {/* Top Breadcrumb Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <button
          onClick={() => {
            setDateFn(new Date());
            setTimeFn("");
            navigate("/");
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Experiences</span>
        </button>

        {exp?.place && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <MapPin className="w-3.5 h-3.5 text-amber-500" />
            <span>{exp.place}</span>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Hero Media Section */}
        <div className="relative w-full h-[240px] sm:h-[360px] md:h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl bg-gray-900 border border-gray-200/50 dark:border-gray-800">
          <img
            src={exp?.pic || image}
            alt={exp?.title || "Experience"}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

          {/* Location & Title Badge */}
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 text-white">
            <div className="flex flex-col gap-1 sm:gap-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] sm:text-xs tracking-wider uppercase w-fit">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Featured Adventure
              </span>
              <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md leading-tight">
                {exp?.title || "Extraordinary Experience"}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl border border-white/20 self-start sm:self-auto flex-shrink-0">
              <span className="text-[10px] sm:text-xs text-gray-300">from</span>
              <span className="text-lg sm:text-2xl font-black text-amber-400">₹{basePrice}</span>
              <span className="text-[10px] sm:text-xs text-gray-300">/ person</span>
            </div>
          </div>
        </div>

        {/* Main Content 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pt-6 sm:pt-8 items-start">
          
          {/* Left Column (8 cols): Details, 3D Compass, Schedule */}
          <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
            
            {/* BottomBar handles Details, Highlights & Booking Dates/Times */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm">
              <BottomBar
                experience={exp}
                date={date.value}
                time={time.value}
                setDate={setDateFn}
                setTime={setTimeFn}
              />
            </div>

            {/* Interactive 3D Destination Sphere / Hologram */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    3D Holographic Projection
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                    Interactive holographic visualization of {exp?.place || "this destination"}
                  </p>
                </div>
              </div>

              <Experience3DViewer
                placeName={exp?.place || "Destination"}
                experienceTitle={exp?.title || ""}
                imageUrl={exp?.pic || image}
              />
            </div>

            {/* Experience Inclusions */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col gap-4">
              <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-white">
                What's Included
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Certified professional local instructor</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>All necessary equipment & safety gear</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Refreshments & bottled water</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Digital high-res photos from the tour</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Sticky Booking Summary Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-xl flex flex-col gap-5">
              
              <div className="flex items-baseline justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <span className="text-xs text-gray-500 block">Pricing</span>
                  <span className="text-2xl font-extrabold text-gray-950 dark:text-white">
                    ₹{basePrice}
                  </span>
                  <span className="text-xs text-gray-500"> / guest</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-semibold">
                  Available
                </span>
              </div>

              {/* Guest Counter */}
              <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Participants
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <button
                    onClick={handleDecrease}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm transition-all"
                  >
                    -
                  </button>
                  <span className="text-sm font-bold w-4 text-center text-gray-900 dark:text-gray-100">
                    {quantity.value}
                  </span>
                  <button
                    onClick={handleIncrease}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm transition-all"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Booking Schedule Status */}
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/70 dark:border-gray-700/60 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Date</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {date.value
                      ? `${new Date(date.value).toLocaleString("en-US", {
                          month: "short",
                        })} ${new Date(date.value).getDate()}, ${new Date(
                          date.value
                        ).getFullYear()}`
                      : "Not selected"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Time Slot</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {time.value || "Not selected"}
                  </span>
                </div>
              </div>

              {/* Price Calculation Breakdown */}
              <div className="flex flex-col gap-2 text-xs text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>
                    ₹{basePrice} × {quantity.value} {quantity.value > 1 ? "guests" : "guest"}
                  </span>
                  <span>₹{subtotal.value > 0 ? subtotal.value : basePrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Service fee</span>
                  <span>₹59</span>
                </div>
                <div className="h-px bg-gray-200 dark:bg-gray-800 my-1" />
                <div className="flex justify-between text-base font-bold text-gray-950 dark:text-white">
                  <span>Total Amount</span>
                  <span className="text-amber-500">₹{calculatedTotal}</span>
                </div>
              </div>

              {/* Confirm CTA */}
              <Button
                onClick={() => {
                  if (!isBookingReady) {
                    toast.error("Please pick your preferred date and time slot.");
                    return;
                  }
                  navigate(`/checkout/${exp?._id}`);
                  dispatch(setExperience(exp));
                }}
                disabled={!isBookingReady}
                className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20"
                text={isBookingReady ? "Confirm & Reserve" : "Select Date & Time"}
                startIcon={<CalendarCheck className="w-4 h-4" />}
              />

              {/* Trust & Guarantee */}
              <div className="pt-2 flex flex-col gap-2 text-[11px] text-gray-500 dark:text-gray-400 text-center">
                <div className="flex items-center justify-center gap-1.5 text-gray-700 dark:text-gray-300 font-medium">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span>100% Risk-Free Booking Guarantee</span>
                </div>
                <p>Free cancellation up to 24 hours before your experience begins.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperiencePage;
