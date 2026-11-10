import React, { useEffect, useRef } from 'react';
import Button from './Button';
import Input from './Input';
import { UpdateExperience } from '../utils/react-queries/queries/query-mutations';
import { useForm } from 'react-hook-form';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import TextArea from './TextArea';
import { X, Edit3, Upload, Calendar, Clock, DollarSign, MapPin, Tag } from 'lucide-react';

interface IUpdateModal {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  _id: string;
}

interface OptionalInput {
  title?: string;
  description?: string;
  price?: number;
  place?: string;
  timings?: string;
  offerCode?: string;
  offerPercent?: number;
  date?: string;
  pic?: FileList;
}

const UpdateModal = ({ setOpen, open, _id }: IUpdateModal) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const { mutateAsync: updateExperience, isPending } = UpdateExperience();
  const { register, handleSubmit } = useForm<OptionalInput>({
    defaultValues: {
      title: "",
      description: "",
      price: -1,
      place: "",
      timings: "",
      offerCode: "",
      offerPercent: 0,
      date: "",
    },
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (e.target instanceof Node && modalRef.current && !modalRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setOpen]);

  const onSubmit = async (data: OptionalInput) => {
    try {
      let pic = null;
      if (data.pic && data.pic[0]) {
        pic = data.pic[0];
      }
      const token = Cookies.get("admin-auth-booklit-token") || "";
      const offerCode = data.offerCode || "";
      const offerPercent = data.offerPercent || 0;
      await updateExperience({
        pic,
        token,
        bookingData: data.timings || "",
        description: data.description || "",
        offerCode,
        place: data.place || "",
        date: data.date || "",
        price: data.price !== undefined ? data.price : -1,
        title: data.title || "",
        offerPercent,
        _id,
      });
      setOpen(false);
      toast.success("Experience updated successfully");
    } catch (error) {
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Something went wrong" };
      toast.error(message);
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
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white">
                Update Experience
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                Modify existing listing details (leave blank to keep unchanged)
              </p>
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto thin-scrollbar">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Title
              </label>
              <Input {...register("title")} placeholder="New Title" />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Description
              </label>
              <TextArea rows={3} {...register("description")} placeholder="Updated description..." />
            </div>

            {/* Price & Place */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                  Price (₹ per person)
                </label>
                <Input type="number" {...register("price")} placeholder="New price" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  Destination / Place
                </label>
                <Input {...register("place")} placeholder="New place" />
              </div>
            </div>

            {/* Timings & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Timings
                </label>
                <Input {...register("timings")} placeholder="e.g. 08:00AM 02:00PM" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  Date
                </label>
                <Input type="date" {...register("date")} />
              </div>
            </div>

            {/* Offer Code & Percent */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-500" />
                  Offer Code
                </label>
                <Input {...register("offerCode")} placeholder="e.g. SUMMER30" className="uppercase font-semibold" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Offer %
                </label>
                <Input type="number" {...register("offerPercent")} placeholder="30" />
              </div>
            </div>

            {/* Image */}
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

            {/* Submit */}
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
