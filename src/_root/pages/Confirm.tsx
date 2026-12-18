import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Cookies from "js-cookie";
import Button from "../../components/Button";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Copy,
  Check,
  Compass,
  ShoppingBag,
  Sparkles,
  QrCode,
  CalendarCheck,
  ShieldCheck,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { GetBookingDetails } from "../../utils/react-queries/queries/query-mutations";

const Confirm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const token = Cookies.get("auth-booklit-token") || "";

  const { data } = GetBookingDetails(token, id || "");
  const booking = data?.booking;
  const displayRef = booking?.bookingRef || id || "BK-CONFIRMED";

  useEffect(() => {
    try {
      const end = Date.now() + 1.5 * 1000;
      const colors = ["#f59e0b", "#10b981", "#38bdf8", "#facc15"];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    } catch {
      // Fallback gracefully if confetti fails
    }
  }, []);

  const copyRefId = () => {
    navigator.clipboard.writeText(displayRef);
    setCopied(true);
    toast.success("Booking reference copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden">
      <div className="pointer-events-none absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center gap-6 animate-in zoom-in-95 duration-300">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-20 h-20 bg-green-500/20 rounded-full animate-ping" />
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 text-white flex items-center justify-center shadow-lg shadow-green-500/30">
            <CheckCircle2 className="w-10 h-10" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 text-green-700 dark:text-green-400 text-xs font-semibold mx-auto border border-green-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Booking Confirmed & Verified</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
            You're All Set for Adventure!
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 max-w-sm">
            {booking?.experience?.title
              ? `Your pass for ${booking.experience.title} is confirmed and ready.`
              : "We have confirmed your reservation and saved your electronic pass."}
          </p>
        </div>

        {/* Digital Ticket Pass Card */}
        <div className="w-full bg-gray-50 dark:bg-gray-800/60 rounded-2xl p-4 sm:p-5 border border-dashed border-gray-300 dark:border-gray-700 flex flex-col gap-4 text-left">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-3">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Booking Reference
              </span>
              <span className="text-sm sm:text-base font-mono font-bold text-gray-900 dark:text-gray-100">
                {displayRef}
              </span>
            </div>

            <button
              onClick={copyRefId}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all active:scale-95 shadow-sm"
              title="Copy reference code"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy Code"}</span>
            </button>
          </div>

          {booking && (
            <div className="grid grid-cols-2 gap-2.5 text-xs border-b border-gray-200 dark:border-gray-700 pb-3">
              {booking.experience?.place && (
                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                  <MapPin className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{booking.experience.place}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                <span>
                  {new Date(booking.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  • {booking.timings}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Users className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                <span>
                  {booking.quantity} Guest{booking.quantity > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-gray-900 dark:text-white">
                <span>Total Paid: ₹{booking.totalAmount}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                <CalendarCheck className="w-3.5 h-3.5 text-amber-500" />
                Valid for Scheduled Date & Time
              </span>
              <span className="text-[11px] text-gray-500">
                Show this digital pass at the experience meeting point.
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-800 dark:text-gray-200 flex-shrink-0 shadow-sm">
              <QrCode className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => navigate("/purchases")}
            variant="outline"
            className="flex-1 py-3 text-sm"
            text="My Bookings"
            startIcon={<ShoppingBag className="w-4 h-4 text-amber-500" />}
          />
          <Button
            onClick={() => navigate("/")}
            className="flex-1 py-3 text-sm font-semibold"
            text="Explore More"
            startIcon={<Compass className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-1 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
          <span>Guaranteed by Booklit Experience Network</span>
        </div>
      </div>
    </div>
  );
};

export default Confirm;
