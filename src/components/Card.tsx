import { useNavigate } from "react-router-dom";
import ListingImage from "./ListingImage";
import Button from "./Button";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { useAppSelector } from "../hooks/useRootState";
import { setSubTotal } from "../features/subTotalSlice";
import { resetQuantity } from "../features/quantitySlice";
import { setDate } from "../features/dateSlice";
import { setTime } from "../features/timeSlice";
import { setSavedIds } from "../features/authSlice";
import {
  DeleteExperience,
  ToggleSavedMutation,
} from "../utils/react-queries/queries/query-mutations";
import type { AxiosError } from "axios";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useState } from "react";
import UpdateModal from "./UpdateModal";
import { MapPin, ArrowRight, Star, Trash2, Edit3, Sparkles, Clock, Heart } from "lucide-react";

interface ICard {
  pic: string;
  price: number;
  place: string;
  description: string;
  title: string;
  _id: string;
  category?: string;
  duration?: string;
  averageRating?: number;
  reviewCount?: number;
  isUpdateOrDelete?: boolean;
}

const Card = ({
  pic,
  price,
  place,
  description,
  title,
  _id,
  category,
  duration,
  averageRating = 0,
  reviewCount = 0,
  isUpdateOrDelete = false,
}: ICard) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth).value;
  const [isUpdate, setIsUpdate] = useState(false);
  const { mutateAsync: deleteExperience, isPending: isDeleting } = DeleteExperience();
  const { mutateAsync: toggleSaved, isPending: isTogglingSave } = ToggleSavedMutation();

  const isSaved = Boolean(user.savedExperiences?.includes(_id));

  const handleNavigate = () => {
    dispatch(resetQuantity());
    dispatch(setDate(null));
    dispatch(setTime(""));
    dispatch(setSubTotal(price));
    navigate(`/experience/details/${_id}`);
  };

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const token = Cookies.get("auth-booklit-token") || "";
    if (!token || user._id === null) {
      toast.info("Please sign in to save experiences");
      navigate("/login");
      return;
    }
    try {
      const res = await toggleSaved({ token, experienceId: _id });
      if (Array.isArray(res?.savedExperiences)) {
        dispatch(setSavedIds(res.savedExperiences.map((id: string) => String(id))));
      }
      toast.success(res?.saved ? "Saved to your wishlist" : "Removed from wishlist");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Could not update wishlist");
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      return;
    }
    try {
      const token = Cookies.get("admin-auth-booklit-token") || "";
      await deleteExperience({ id: _id, token });
      toast.success("Experience deleted successfully");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Failed to delete experience");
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
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleNavigate();
          }
        }}
        className="group relative flex flex-col justify-between w-full rounded-2xl bg-white dark:bg-gray-800/90 border border-gray-200/80 dark:border-gray-700/70 shadow-sm hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer overflow-hidden focus:outline-none focus:ring-2 focus:ring-amber-500/40"
      >
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-900">
          <ListingImage
            src={pic}
            alt={title || "Experience"}
            category={category}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 pointer-events-none" />

          {place && (
            <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-medium shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span className="truncate max-w-[130px]">{place}</span>
            </div>
          )}

          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {!isUpdateOrDelete && (
              <button
                type="button"
                disabled={isTogglingSave}
                onClick={handleToggleSave}
                aria-label={isSaved ? "Remove from saved" : "Save experience"}
                className={`p-1.5 rounded-full backdrop-blur-md transition-all active:scale-90 shadow-sm ${
                  isSaved
                    ? "bg-rose-500 text-white"
                    : "bg-white/90 dark:bg-gray-900/90 text-gray-700 dark:text-gray-200 hover:text-rose-500"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-white" : ""}`} />
              </button>
            )}

            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md text-xs font-semibold text-gray-900 dark:text-gray-100 shadow-sm">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{reviewCount > 0 ? averageRating.toFixed(1) : "New"}</span>
            </div>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-medium text-gray-200">from</span>
              <span className="text-xl font-bold tracking-tight text-amber-400">₹{price}</span>
              <span className="text-[10px] text-gray-300">/ person</span>
            </div>
            {category && (
              <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-semibold uppercase tracking-wider text-white border border-white/15">
                {category}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-gray-50 line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              {title || "Extraordinary Experience"}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
              {description ||
                "Explore this one-of-a-kind immersive adventure crafted with local passion and expertise."}
            </p>
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-2">
            {!isUpdateOrDelete ? (
              <div className="w-full flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                  {duration ? (
                    <>
                      <Clock className="w-3.5 h-3.5" />
                      {duration}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Instant Booking
                    </>
                  )}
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
                    className="p-2 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-900 transition-all active:scale-95 disabled:opacity-50"
                    title="Delete experience"
                    aria-label="Delete experience"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleOpenUpdate}
                    className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-900 transition-all active:scale-95"
                    title="Edit experience"
                    aria-label="Edit experience"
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
