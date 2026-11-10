import { useNavigate } from "react-router-dom";
import image from "../assets/test.jpg";
import Button from "./Button";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { setSubTotal } from "../features/subTotalSlice";
import { resetQuantity } from "../features/quantitySlice";
import { setDate } from "../features/dateSlice";
import { setTime } from "../features/timeSlice";
import { DeleteExperience } from "../utils/react-queries/queries/query-mutations";
import type { AxiosError } from "axios";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useState } from "react";
import UpdateModal from "./UpdateModal";
import { MapPin, ArrowRight, Star, Trash2, Edit3, Sparkles } from "lucide-react";

interface ICard {
  pic: string;
  price: number;
  place: string;
  description: string;
  title: string;
  _id: string;
  isUpdateOrDelete?: boolean;
}

const Card = ({
  pic,
  price,
  place,
  description,
  title,
  _id,
  isUpdateOrDelete = false,
}: ICard) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isUpdate, setIsUpdate] = useState(false);
  const { mutateAsync: deleteExperience, isPending: isDeleting } = DeleteExperience();

  const handleNavigate = () => {
    dispatch(resetQuantity());
    dispatch(setDate(new Date()));
    dispatch(setTime(""));
    dispatch(setSubTotal(price));
    navigate(`/experience/details/${_id}`);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = Cookies.get("admin-auth-booklit-token") || "";
      await deleteExperience({ id: _id, token });
      toast.success("Experience deleted successfully");
    } catch (error) {
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Something went wrong" };
      toast.error(message);
    }
  };

  const handleOpenUpdate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsUpdate(true);
  };

  return (
    <>
      {isUpdate && <UpdateModal open={isUpdate} setOpen={setIsUpdate} _id={_id} />}
      
      <div
        onClick={handleNavigate}
        className="group relative flex flex-col justify-between w-full rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/80 dark:border-gray-700/70 shadow-sm hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer overflow-hidden"
      >
        {/* Card Image with Overlays */}
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-900">
          <img
            src={pic || image}
            alt={title || "Experience"}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = image;
            }}
          />

          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

          {/* Location Badge on Image */}
          {place && (
            <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-medium shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate max-w-[140px]">{place}</span>
            </div>
          )}

          {/* Rating Badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md text-xs font-semibold text-gray-900 dark:text-gray-100 shadow-sm">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>4.9</span>
          </div>

          {/* Price Tag Overlay at Bottom of Image */}
          <div className="absolute bottom-3 left-3 flex items-baseline gap-1 text-white">
            <span className="text-[11px] font-medium text-gray-200">from</span>
            <span className="text-xl font-bold tracking-tight text-amber-400">₹{price}</span>
            <span className="text-[10px] text-gray-300">/ person</span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-gray-50 line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              {title || "Extraordinary Experience"}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
              {description || "Explore this one-of-a-kind immersive adventure crafted with local passion and expertise."}
            </p>
          </div>

          {/* Card Footer */}
          <div className="pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-2">
            {!isUpdateOrDelete ? (
              <div className="w-full flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  Instant Booking
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-gray-200 group-hover:text-amber-500 transition-colors">
                  Details
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="p-2 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-900 transition-all active:scale-95"
                    title="Delete experience"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleOpenUpdate}
                    className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-900 transition-all active:scale-95"
                    title="Edit experience"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
                <Button
                  onClick={handleNavigate}
                  variant="outline"
                  padding="px-3 py-1.5"
                  curve="rounded-lg"
                  text="Preview"
                  endIcon={<ArrowRight className="w-3.5 h-3.5" />}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Card;
