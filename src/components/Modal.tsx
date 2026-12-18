import React, { useEffect, useRef } from "react";
import Button from "./Button";
import Input from "./Input";
import { CreateExperience } from "../utils/react-queries/queries/query-mutations";
import { useForm } from "react-hook-form";
import Cookies from "js-cookie";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import TextArea from "./TextArea";
import {
  X,
  Sparkles,
  Upload,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Tag,
  Users,
  Layers,
} from "lucide-react";

interface IModal {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface InputForm {
  title: string;
  description: string;
  price: number;
  place: string;
  timings: string;
  offerCode?: string;
  offerPercent?: number;
  date: string;
  category: string;
  duration: string;
  maxGuests: number;
  pic: FileList;
}

const Modal = ({ setOpen, open }: IModal) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const { mutateAsync: createExperience, isPending } = CreateExperience();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InputForm>({
    defaultValues: {
      title: "",
      description: "",
      price: 999,
      place: "",
      timings: "07:00AM 11:30AM 04:30PM",
      offerCode: "",
      offerPercent: 0,
      date: "",
      category: "adventure",
      duration: "2 - 3 Hours",
      maxGuests: 10,
    },
  });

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

  const onSubmit = async (data: InputForm) => {
    try {
      const pic = data.pic[0];
      if (!pic) {
        toast.error("Please select a cover photo");
        return;
      }
      const token = Cookies.get("admin-auth-booklit-token") || "";
      const offerCode = data.offerCode?.trim().toUpperCase() || "";
      const offerPercent = Number(data.offerPercent) || 0;

      if (offerCode && (offerPercent < 1 || offerPercent > 95)) {
        toast.error("Offer discount % must be between 1 and 95 when an offer code is provided");
        return;
      }
      if (!offerCode && offerPercent > 0) {
        toast.error("Please enter an Offer Code for this discount, or set Discount % to 0");
        return;
      }

      await createExperience({
        pic,
        token,
        bookingData: data.timings,
        description: data.description,
        offerCode,
        place: data.place,
        date: data.date,
        price: Number(data.price),
        title: data.title,
        offerPercent,
        category: data.category,
        duration: data.duration,
        maxGuests: Number(data.maxGuests) || 10,
      });
      setOpen(false);
      toast.success("Experience created successfully");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return !open ? null : (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        ref={modalRef}
        className="w-full max-w-2xl max-h-[92vh] bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white">
                Create New Experience
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                Publish a new activity to the catalog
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

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto thin-scrollbar">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Title *
              </label>
              <Input
                {...register("title", {
                  required: "Title is required",
                  minLength: { value: 3, message: "Title must be at least 3 characters" },
                })}
                placeholder="e.g. Sunset Kayaking in Mandovi River"
              />
              {errors.title && <span className="text-xs text-red-500">{errors.title.message}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Description *
              </label>
              <TextArea
                rows={3}
                {...register("description", {
                  required: "Description is required",
                  minLength: { value: 10, message: "Description must be at least 10 characters" },
                })}
                placeholder="Provide a compelling narrative of what guests will experience..."
              />
              {errors.description && (
                <span className="text-xs text-red-500">{errors.description.message}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                  Price (₹ per person) *
                </label>
                <Input
                  type="number"
                  {...register("price", {
                    required: "Price is required",
                    min: { value: 1, message: "Price must be greater than 0" },
                  })}
                  placeholder="1499"
                />
                {errors.price && (
                  <span className="text-xs text-red-500">{errors.price.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  Destination / Place *
                </label>
                <Input
                  {...register("place", {
                    required: "Place is required",
                  })}
                  placeholder="e.g. Goa, India"
                />
                {errors.place && (
                  <span className="text-xs text-red-500">{errors.place.message}</span>
                )}
              </div>
            </div>

            {/* Category, Duration, Max Guests */}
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
                <Input {...register("duration")} placeholder="e.g. 2 - 3 Hours" />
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
                  Timings (Space-separated) *
                </label>
                <Input
                  {...register("timings", {
                    required: "Timings are required",
                  })}
                  placeholder="e.g. 07:00AM 11:30AM 04:30PM"
                />
                {errors.timings && (
                  <span className="text-xs text-red-500">{errors.timings.message}</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  Initial Date *
                </label>
                <Input
                  type="date"
                  {...register("date", {
                    required: "Date is required",
                  })}
                />
                {errors.date && <span className="text-xs text-red-500">{errors.date.message}</span>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-500" />
                  Offer Code (Optional)
                </label>
                <Input
                  {...register("offerCode")}
                  placeholder="e.g. EARLYBIRD20"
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
                Cover Photo *
              </label>
              <Input
                type="file"
                accept="image/*"
                {...register("pic", { required: "Cover photo is required" })}
                className="cursor-pointer file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-500 file:text-slate-950"
              />
              {errors.pic && <span className="text-xs text-red-500">{errors.pic.message}</span>}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                loading={isPending}
                loadingText="Publishing Experience..."
                text="Publish Experience"
                className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Modal;
