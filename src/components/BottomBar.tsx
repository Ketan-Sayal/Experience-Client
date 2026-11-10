import { useState } from "react";
import ToggleButton from "./ToggleButton";
import Button from "./Button";
import { Calendar, Clock, MapPin, Sparkles, CheckCircle, Info } from "lucide-react";

interface IBookingSlot {
  _id?: string;
  date: Date;
  timings: string[];
}

interface IBookedSlot {
  _id?: string;
  date: string;
  timings: string[];
  user: string;
}

interface IOfferCode {
  _id?: string;
  code: string;
  offerPercent: number;
}

interface IExperience {
  _id: string;
  adminId: string;
  title: string;
  description: string;
  place: string;
  price: number;
  bookingsData: IBookingSlot[];
  offerCodesData: IOfferCode[];
  alreadyBooked: IBookedSlot[];
  pic: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

interface IBottomBar {
  date: Date;
  setDate: (date: Date) => void;
  time: string;
  setTime: (time: string) => void;
  experience?: IExperience | null;
}

const BottomBar = ({ date, setDate, time, setTime, experience = null }: IBottomBar) => {
  const [dateI, setDateI] = useState<number>(0);

  const availableSlots = experience?.bookingsData || [];

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Title & Description */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider border border-amber-500/20">
            Hosted Experience
          </span>
          <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium">
            <CheckCircle className="w-3.5 h-3.5" />
            Instant Confirmation
          </span>
        </div>

        <h2 className="text-lg sm:text-2xl font-bold text-gray-950 dark:text-white tracking-tight">
          About this experience
        </h2>

        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
          <MapPin className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span className="font-medium text-gray-900 dark:text-gray-100">
            {experience?.place || "Scenic Location"}
          </span>
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed mt-2 whitespace-pre-line">
          {experience?.description ||
            "Join our local connoisseurs for an unforgettable journey. Experience the culture, sights, and hidden gems that only locals know about."}
        </p>
      </div>

      {/* Experience Highlights Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-4 border-y border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-700/60">
          <Sparkles className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">Expert Guide</span>
            <span className="text-[11px] text-gray-500">English & Hindi</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-700/60">
          <Clock className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">2 - 3 Hours</span>
            <span className="text-[11px] text-gray-500">Flexible pacing</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-700/60 col-span-2 sm:col-span-1">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">Free Cancel</span>
            <span className="text-[11px] text-gray-500">Up to 24h prior</span>
          </div>
        </div>
      </div>

      {/* Date & Time Slot Selection */}
      <div className="flex flex-col gap-5 pt-2">
        {/* Date Selection Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-950 dark:text-white flex items-center gap-2 text-base">
              <Calendar className="w-4 h-4 text-amber-500" />
              1. Select Date
            </h3>
            <span className="text-xs text-gray-500">Available dates</span>
          </div>

          {availableSlots.length > 0 ? (
            <div className="flex gap-2.5 items-center flex-wrap">
              {availableSlots.map((data, i: number) => {
                const slotDate = new Date(data.date);
                const isUpcoming =
                  new Date(new Date().setHours(0, 0, 0, 0)).getTime() <= slotDate.getTime();

                const formattedDisplay = `${slotDate.toLocaleString("en-US", {
                  weekday: "short",
                })}, ${slotDate.toLocaleString("en-US", { month: "short" })} ${slotDate.getDate()}`;

                const compareVal = `${new Date(date).toLocaleString("en-US", {
                  weekday: "short",
                })}, ${new Date(date).toLocaleString("en-US", { month: "short" })} ${new Date(
                  date
                ).getDate()}`;

                if (isUpcoming) {
                  return (
                    <ToggleButton
                      key={i}
                      text={formattedDisplay}
                      onClick={() => {
                        setDate(new Date(data.date));
                        setDateI(i);
                        setTime("");
                      }}
                      value={compareVal}
                    />
                  );
                } else {
                  return (
                    <Button
                      key={i}
                      className="max-w-fit opacity-40 cursor-not-allowed"
                      text={formattedDisplay}
                      disabled={true}
                      variant="outline"
                      padding="px-3 py-1.5"
                    />
                  );
                }
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-500" />
              No scheduled dates currently available. Please check back later.
            </div>
          )}
        </div>

        {/* Time Selection Section */}
        {availableSlots.length > 0 && availableSlots[dateI]?.timings && (
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-950 dark:text-white flex items-center gap-2 text-base">
                <Clock className="w-4 h-4 text-amber-500" />
                2. Select Time Slot
              </h3>
              <span className="text-xs text-gray-500">IST (GMT +5:30)</span>
            </div>

            <div className="flex gap-2.5 items-center flex-wrap">
              {availableSlots[dateI].timings.map((timeSlot) => (
                <ToggleButton
                  key={timeSlot}
                  text={timeSlot}
                  onClick={() => setTime(timeSlot)}
                  value={time}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BottomBar;
