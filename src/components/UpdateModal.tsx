import React, { useEffect, useRef } from "react";
import Button from "./Button";
import Input from "./Input";
import {
  GetExperienceById,
  UpdateExperience,
} from "../utils/react-queries/queries/query-mutations";
import { useForm } from "react-hook-form";
import Cookies from "js-cookie";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import TextArea from "./TextArea";
import {
  X,
  Edit3,
  Upload,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Tag,
  Layers,
  Users,
  Trash2,
} from "lucide-react";

interface IUpdateModal {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  _id: string;
}

interface OptionalInput {
  title: string;
  description: string;
  price: number | string;
  place: string;
  timings: string;
  offerCode: string;
  offerPercent: number | string;
  date: string;
  category: string;
  duration: string;
  maxGuests: number | string;
  pic?: FileList;
}

const UpdateModal = ({ setOpen, open, _id }: IUpdateModal) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const { data: expData } = GetExperienceById(_id);
  const existingExp = expData?.experience;
  const { mutateAsync: updateExperience, isPending } = UpdateExperience();

  const { register, handleSubmit, reset } = useForm<OptionalInput>({
    defaultValues: {
      title: "",
      description: "",
      price: "",
      place: "",
      timings: "",
      offerCode: "",
      offerPercent: "",
      date: "",
      category: "adventure",
      duration: "2 - 3 Hours",
      maxGuests: 10,
    },
  });

  useEffect(() => {
    if (existingExp) {
      reset({
        title: existingExp.title || "",
        description: existingExp.description || "",
        price: existingExp.price ?? "",
        place: existingExp.place || "",
        timings: "",
        offerCode: "",
        offerPercent: "",
        date: "",
        category: existingExp.category || "adventure",
        duration: existingExp.duration || "2 - 3 Hours",
        maxGuests: existingExp.maxGuests || 10,
      });
    }
  }, [existingExp, reset]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (e.target instanceof Node && modalRef.current && !modalRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [setOpen]);

  const handleRemoveOffer = async (code: string) => {
    try {
      const token = Cookies.get("admin-auth-booklit-token") || "";
      await updateExperience({
        _id,
        token,
        pic: null,
        title: "",
        description: "",
        price: -1,
        place: "",
        bookingData: "",
        date: "",
        offerCode: "",
        offerPercent: 0,
        removeOfferCode: code,
      });
      toast.success(`Promo code ${code} removed`);
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Failed to remove promo code");
    }
  };

  const onSubmit = async (data: OptionalInput) => {
    try {
      const pic = data.pic && data.pic[0] ? data.pic[0] : null;
      const token = Cookies.get("admin-auth-booklit-token") || "";
      const offerCode = data.offerCode?.trim().toUpperCase() || "";
      const offerPercent = Number(data.offerPercent) || 0;

      if (offerCode && (offerPercent < 1 || offerPercent > 95)) {
        toast.error("Offer discount % must be between 1 and 95 when an offer code is provided");
        return;
      }
      if (!offerCode && offerPercent > 0) {
        toast.error("Please enter an Offer Code for this discount, or leave Discount % empty");
        return;
      }

      await updateExperience({
        pic,
        token,
        bookingData: data.timings || "",
        description: data.description || "",
        offerCode,
        place: data.place || "",
        date: data.date || "",
        price: data.price !== "" && data.price !== undefined ? Number(data.price) : -1,
        title: data.title || "",
        offerPercent,
        category: data.category,
        duration: data.duration,
        maxGuests: Number(data.maxGuests) || undefined,
        _id,
      });
      setOpen(false);
      toast.success("Experience updated successfully");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return !open ? null : (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl max-h-[92vh] bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white">
                Update Experience
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                Edit details, add new date slots, or manage promo codes
              </p>
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            aria-label="Close modal"
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto thin-scrollbar">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Title</label>
              <Input {...register("title")} placeholder="Experience Title" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Description
              </label>
              <TextArea rows={3} {...register("description")} placeholder="Updated description..." />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                  Price (₹ per person)
                </label>
                <Input type="number" min={0} {...register("price")} placeholder="Price" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  Destination / Place
                </label>
                <Input {...register("place")} placeholder="Place" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  Category
                </label>
                <select
                  {...register("category")}
                  className="w-full px-3 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-gray-800/90 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700/80 focus:outline-none focus:border-amber-500"
                >
                  <option value="adventure">Adventure</option>
                  <option value="nature">Mountain & Trek</option>
                  <option value="water">Water & Beach</option>
                  <option value="food">Culinary & Food</option>
                  <option value="culture">Culture & Heritage</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Duration
                </label>
                <Input {...register("duration")} placeholder="2 - 3 Hours" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-500" />
                  Max Guests
                </label>
                <Input type="number" min={1} max={50} {...register("maxGuests")} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Add Timings (Optional)
                </label>
                <Input {...register("timings")} placeholder="e.g. 08:00AM 02:00PM" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  For Date (Optional)
                </label>
                <Input type="date" {...register("date")} />
              </div>
            </div>

            {existingExp?.offerCodesData?.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Active Promo Codes
                </span>
                <div className="flex flex-wrap gap-2">
                  {existingExp.offerCodesData.map((offer: { code: string; offerPercent: number }) => (
                    <span
                      key={offer.code}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs font-semibold text-amber-700 dark:text-amber-300"
                    >
                      <span>
                        {offer.code} ({offer.offerPercent}% off)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOffer(offer.code)}
                        className="text-red-500 hover:text-red-600"
                        title="Remove promo code"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-500" />
                  Add / Update Offer Code (Optional)
                </label>
                <Input
                  {...register("offerCode")}
                  placeholder="e.g. SUMMER30"
                  className="uppercase font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Offer Discount % (Optional)
                </label>
                <Input type="number" min={0} max={95} {...register("offerPercent")} placeholder="0" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <Upload className="w-3.5 h-3.5 text-amber-500" />
                Change Cover Photo
              </label>
              <Input
                type="file"
                accept="image/*"
                {...register("pic")}
                className="cursor-pointer file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-500 file:text-slate-950"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                loading={isPending}
                loadingText="Updating Experience..."
                text="Update Experience"
                className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateModal;
